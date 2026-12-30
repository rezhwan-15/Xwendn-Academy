import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ChevronLeft,
  Home,
  LogOut,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CHAT_MESSAGE_MAX_LENGTH,
  appendEphemeralMessage,
  clearSessionOnLeave,
  sanitizeChatText,
  sanitizeDisplayName,
  type EphemeralChatMessage,
  type RoomParticipant,
} from '../utils/studyRoomLogic';
import cozyNightStudyImg from '../assets/images/cozy_night_study_room_1798658631266.jpg';
import { CozyStudyIllustration } from './CozyStudyIllustration';

interface StudyRoomViewProps {
  user: User | null;
  onGoHome: () => void;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

const NICKNAME_STORAGE_KEY = 'xwendn_room_nickname';

export function StudyRoomView({ user, onGoHome }: StudyRoomViewProps) {
  const [wsConnected, setWsConnected] = useState(false);
  const [myClientId, setMyClientId] = useState<string | null>(null);
  const [inRoom, setInRoom] = useState(false);
  const [participants, setParticipants] = useState<RoomParticipant[]>([]);
  const [onlineCount, setOnlineCount] = useState(0);
  const [messages, setMessages] = useState<EphemeralChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');

  const [customName, setCustomName] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(NICKNAME_STORAGE_KEY);
      if (saved && saved.trim()) return saved;
    } catch {
      // Ignore storage failures
    }
    return user?.displayName || user?.email?.split('@')[0] || '';
  });
  const [nameError, setNameError] = useState('');

  const [isMicOn, setIsMicOn] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const inRoomRef = useRef(false);
  const myClientIdRef = useRef<string | null>(null);
  const customNameRef = useRef(customName);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const remoteAudiosRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const audioContextRef = useRef<AudioContext | null>(null);
  const vadIntervalRef = useRef<number | null>(null);
  const lastSpeakingRef = useRef(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    inRoomRef.current = inRoom;
  }, [inRoom]);

  useEffect(() => {
    myClientIdRef.current = myClientId;
  }, [myClientId]);

  useEffect(() => {
    customNameRef.current = customName;
  }, [customName]);

  useEffect(() => {
    if (!customName && (user?.displayName || user?.email)) {
      setCustomName(user.displayName || user.email?.split('@')[0] || '');
    }
  }, [user?.displayName, user?.email, customName]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    for (const audio of remoteAudiosRef.current.values()) {
      audio.muted = isSpeakerMuted;
    }
  }, [isSpeakerMuted]);

  const stopVoiceHardware = () => {
    if (vadIntervalRef.current !== null) {
      window.clearInterval(vadIntervalRef.current);
      vadIntervalRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => undefined);
      audioContextRef.current = null;
    }
    if (localStreamRef.current) {
      for (const track of localStreamRef.current.getTracks()) {
        track.stop();
      }
      localStreamRef.current = null;
    }
    lastSpeakingRef.current = false;
    setMicLevel(0);
  };

  const cleanupPeerConnections = () => {
    for (const pc of peerConnectionsRef.current.values()) {
      pc.close();
    }
    peerConnectionsRef.current.clear();

    for (const audio of remoteAudiosRef.current.values()) {
      audio.srcObject = null;
      audio.remove();
    }
    remoteAudiosRef.current.clear();
  };

  const createPeerConnection = (peerId: string, initiateOffer: boolean) => {
    const existing = peerConnectionsRef.current.get(peerId);
    if (existing) return existing;

    const pc = new RTCPeerConnection(RTC_CONFIG);
    peerConnectionsRef.current.set(peerId, pc);

    if (localStreamRef.current) {
      for (const track of localStreamRef.current.getTracks()) {
        pc.addTrack(track, localStreamRef.current);
      }
    }

    pc.onicecandidate = (event) => {
      if (event.candidate && wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: 'voice:signal',
            targetId: peerId,
            signal: { type: 'candidate', candidate: event.candidate },
          })
        );
      }
    };

    pc.ontrack = (event) => {
      let audio = remoteAudiosRef.current.get(peerId);
      if (!audio) {
        audio = document.createElement('audio');
        audio.autoplay = true;
        audio.muted = isSpeakerMuted;
        remoteAudiosRef.current.set(peerId, audio);
      }
      audio.srcObject = event.streams[0];
      audio.play().catch(() => undefined);
    };

    if (initiateOffer) {
      pc.createOffer()
        .then((offer) => pc.setLocalDescription(offer).then(() => offer))
        .then((offer) => {
          if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(
              JSON.stringify({
                type: 'voice:signal',
                targetId: peerId,
                signal: { type: 'sdp', sdp: offer },
              })
            );
          }
        })
        .catch(() => undefined);
    }

    return pc;
  };

  const handleVoiceSignal = async (fromId: string, signal: Record<string, unknown>) => {
    const pc = createPeerConnection(fromId, false);
    try {
      if (signal.type === 'sdp' && signal.sdp) {
        const desc = new RTCSessionDescription(signal.sdp as RTCSessionDescriptionInit);
        if (desc.type === 'offer' && pc.signalingState !== 'stable') {
          const isPolite = (myClientIdRef.current || '') < fromId;
          if (!isPolite) return;
          await pc.setLocalDescription({ type: 'rollback' });
        }
        await pc.setRemoteDescription(desc);
        if (desc.type === 'offer') {
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(
              JSON.stringify({
                type: 'voice:signal',
                targetId: fromId,
                signal: { type: 'sdp', sdp: answer },
              })
            );
          }
        }
      } else if (signal.type === 'candidate' && signal.candidate) {
        await pc.addIceCandidate(new RTCIceCandidate(signal.candidate as RTCIceCandidateInit));
      }
    } catch {
      // Ignore transient signaling race conditions
    }
  };

  // Connect WebSocket for live lobby count, room presence, voice signaling, and ephemeral chat
  useEffect(() => {
    let disposed = false;
    let reconnectTimer: number | null = null;

    const connect = () => {
      if (disposed) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws/study-room`);
      wsRef.current = ws;

      ws.onopen = () => {
        if (disposed) return;
        setWsConnected(true);
        if (inRoomRef.current) {
          ws.send(
            JSON.stringify({
              type: 'room:join',
              name: sanitizeDisplayName(customNameRef.current),
              photoURL: user?.photoURL || undefined,
            })
          );
        }
      };

      ws.onmessage = (event) => {
        let data: Record<string, unknown>;
        try {
          data = JSON.parse(event.data);
        } catch {
          return;
        }

        switch (data.type) {
          case 'session:ready': {
            setMyClientId(typeof data.clientId === 'string' ? data.clientId : null);
            setOnlineCount(typeof data.count === 'number' ? data.count : 0);
            if (Array.isArray(data.participants)) {
              setParticipants(data.participants as RoomParticipant[]);
            }
            break;
          }
          case 'room:presence': {
            setOnlineCount(typeof data.count === 'number' ? data.count : 0);
            if (Array.isArray(data.participants)) {
              setParticipants(data.participants as RoomParticipant[]);
            }
            break;
          }
          case 'room:peer-joined': {
            const peer = data.participant as RoomParticipant | undefined;
            if (inRoomRef.current && peer && peer.id !== myClientIdRef.current) {
              createPeerConnection(peer.id, true);
            }
            break;
          }
          case 'room:peer-left': {
            const peerId = typeof data.peerId === 'string' ? data.peerId : '';
            if (peerId) {
              const pc = peerConnectionsRef.current.get(peerId);
              if (pc) {
                pc.close();
                peerConnectionsRef.current.delete(peerId);
              }
              const audio = remoteAudiosRef.current.get(peerId);
              if (audio) {
                audio.srcObject = null;
                audio.remove();
                remoteAudiosRef.current.delete(peerId);
              }
            }
            break;
          }
          case 'chat:message': {
            if (inRoomRef.current && data.message) {
              setMessages((prev) =>
                appendEphemeralMessage(prev, data.message as EphemeralChatMessage)
              );
            }
            break;
          }
          case 'chat:error': {
            if (typeof data.message === 'string' && data.message) {
              setVoiceNotice(data.message);
            }
            break;
          }
          case 'voice:signal': {
            if (inRoomRef.current && typeof data.fromId === 'string' && data.signal) {
              handleVoiceSignal(data.fromId, data.signal as Record<string, unknown>);
            }
            break;
          }
        }
      };

      ws.onclose = () => {
        if (disposed) return;
        setWsConnected(false);
        reconnectTimer = window.setTimeout(connect, 2000);
      };
    };

    connect();

    return () => {
      disposed = true;
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      stopVoiceHardware();
      cleanupPeerConnections();
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'room:leave' }));
      }
      wsRef.current?.close();
    };
  }, [user?.photoURL]);

  const handleJoinRoom = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanedName = sanitizeDisplayName(customName);
    if (!customName.trim()) {
      setNameError('تکایە ناوێک بۆ خۆت بنووسە پێش چوونەژوورەوە');
      return;
    }
    setNameError('');
    try {
      localStorage.setItem(NICKNAME_STORAGE_KEY, cleanedName);
    } catch {
      // Ignore storage error
    }

    setMessages([]);
    setVoiceNotice(null);
    setInRoom(true);
    inRoomRef.current = true;
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'room:join',
          name: cleanedName,
          photoURL: user?.photoURL || undefined,
        })
      );
    }
  };

  const handleLeaveRoom = () => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'room:leave' }));
    }
    stopVoiceHardware();
    cleanupPeerConnections();
    const cleared = clearSessionOnLeave();
    setInRoom(cleared.inRoom);
    inRoomRef.current = false;
    setMessages(cleared.messages);
    setIsMicOn(cleared.isMicOn);
    setVoiceNotice(null);
  };

  const requestAudioStream = async (): Promise<MediaStream> => {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('UNSUPPORTED');
    }
    return navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
  };

  const describeMicError = (error: unknown): string => {
    const name = (error as { name?: string })?.name || '';
    const message = (error as { message?: string })?.message || '';
    if (message === 'UNSUPPORTED') {
      return 'ئەم وێبگەڕە پشتگیری مایکرۆفۆن ناکات.';
    }
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      return 'تکایە ڕێگە بە مایکرۆفۆن بدە لە ڕێکخستنی وێبگەڕەکە یان ئایکۆنی قوفڵەکەی سەرەوە.';
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return 'هیچ مایکرۆفۆنێک لەسەر ئامێرەکەت نەدۆزرایەوە.';
    }
    if (name === 'NotReadableError' || name === 'TrackStartError') {
      return 'مایکرۆفۆنەکە لە بەرنامەیەکی تر بەکاردێت، تکایە دایبخە و دووبارە هەوڵبدە.';
    }
    return 'نەتوانرا مایکرۆفۆن بکرێتەوە. تکایە ڕێگەپێدانی دەنگ بپشکنە.';
  };

  const handleToggleMic = async () => {
    if (isMicOn) {
      stopVoiceHardware();
      setIsMicOn(false);
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({ type: 'voice:state', isMicOn: false, isSpeaking: false })
        );
      }
      return;
    }

    setVoiceNotice(null);
    try {
      const stream = await requestAudioStream();
      localStreamRef.current = stream;
      setIsMicOn(true);

      const audioTrack = stream.getAudioTracks()[0];
      for (const [peerId, pc] of peerConnectionsRef.current.entries()) {
        const audioSender = pc.getSenders().find((s) => s.track?.kind === 'audio');
        if (audioSender && audioTrack) {
          await audioSender.replaceTrack(audioTrack);
        } else if (audioTrack) {
          pc.addTrack(audioTrack, stream);
        }
        pc.createOffer()
          .then((offer) => pc.setLocalDescription(offer).then(() => offer))
          .then((offer) => {
            if (wsRef.current?.readyState === WebSocket.OPEN) {
              wsRef.current.send(
                JSON.stringify({
                  type: 'voice:signal',
                  targetId: peerId,
                  signal: { type: 'sdp', sdp: offer },
                })
              );
            }
          })
          .catch(() => undefined);
      }

      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({ type: 'voice:state', isMicOn: true, isSpeaking: false })
        );
      }

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        audioContextRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const buffer = new Uint8Array(analyser.frequencyBinCount);

        vadIntervalRef.current = window.setInterval(() => {
          analyser.getByteFrequencyData(buffer);
          const avg = buffer.reduce((sum, v) => sum + v, 0) / buffer.length;
          const level = Math.min(100, Math.round((avg / 60) * 100));
          setMicLevel(level);
          const speaking = avg > 10;
          if (speaking !== lastSpeakingRef.current) {
            lastSpeakingRef.current = speaking;
            if (wsRef.current?.readyState === WebSocket.OPEN) {
              wsRef.current.send(
                JSON.stringify({ type: 'voice:state', isMicOn: true, isSpeaking: speaking })
              );
            }
          }
        }, 120);
      }
    } catch (error) {
      setVoiceNotice(describeMicError(error));
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeChatText(chatInput);
    if (!cleaned || wsRef.current?.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(JSON.stringify({ type: 'chat:send', text: cleaned }));
    setChatInput('');
  };

  // Lobby View (Matches Screenshot 2 exact image & layout)
  if (!inRoom) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-xl font-bold text-white sm:text-2xl">ژووری خوێندن</h1>
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10"
          >
            <Home className="h-4 w-4" />
            <span>گەڕانەوە</span>
          </button>
        </div>

        <form
          onSubmit={handleJoinRoom}
          className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-[#0d172c] shadow-2xl"
        >
          <div className="relative">
            {imgFailed ? (
              <CozyStudyIllustration className="h-60 w-full sm:h-72" />
            ) : (
              <img
                src={cozyNightStudyImg}
                alt="ژووری خوێندنی شەوانی خوێندن"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-60 w-full object-cover sm:h-72"
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d172c] via-[#0d172c]/20 to-transparent" />

            {/* Live online participant badge matching Screenshot 2 */}
            <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#091224]/85 px-3.5 py-1.5 text-xs font-medium text-slate-100 backdrop-blur-md tabular-nums">
              <span
                className={`h-2 w-2 rounded-full ${
                  wsConnected ? 'bg-emerald-400' : 'bg-slate-400'
                }`}
                aria-hidden="true"
              />
              <span>{onlineCount} کەس لە ژوورەوەیە</span>
            </div>
          </div>

          <div className="space-y-4 px-5 py-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white sm:text-2xl">شەوانی خوێندن</h2>
                <p className="mt-1 text-xs text-slate-400">
                  ڤۆیس و چاتی کاتی — لەگەڵ چوونەدەرەوەدا چاتەکان نامێنن
                </p>
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-5 py-2.5 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500 hover:text-slate-950"
              >
                <span>چوونەژوورەوە</span>
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1.5 border-t border-white/10 pt-3">
              <label htmlFor="room-nickname-input" className="block text-xs text-slate-300">
                ناوی خۆت لە ژوورەکە
              </label>
              <input
                id="room-nickname-input"
                type="text"
                value={customName}
                maxLength={60}
                onChange={(e) => {
                  setCustomName(e.target.value);
                  if (nameError) setNameError('');
                }}
                placeholder="ناوەکەت بنووسە..."
                className="w-full min-h-[44px] rounded-xl border border-white/15 bg-[#081024] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
              />
              {nameError && <p className="text-xs text-rose-400">{nameError}</p>}
            </div>
          </div>
        </form>
      </div>
    );
  }

  // Inside Live Study Room (Voice + Ephemeral Chat + Ephemeral Voice Clips)
  return (
    <div className="space-y-5">
      {/* Room Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                wsConnected ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
              aria-hidden="true"
            />
            <h1 className="text-lg font-bold text-white sm:text-xl">شەوانی خوێندن</h1>
          </div>
          <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
            {participants.length} کەس لە ژوورەوەیە · چاتەکان لەگەڵ چوونەدەرەوە دەسڕدرێنەوە
          </p>
        </div>

        <button
          type="button"
          onClick={handleLeaveRoom}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/15 px-4 py-2 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/25"
        >
          <LogOut className="h-4 w-4" />
          <span>چوونەدەرەوە</span>
        </button>
      </div>

      {voiceNotice && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-100"
        >
          {voiceNotice}
        </div>
      )}

      {/* Voice Controls & Live Participants */}
      <div className="space-y-4 rounded-2xl border border-white/10 bg-[#0b152c]/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-semibold text-slate-200">دەنگ و بەشداربووان (ڤۆیس)</span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleMic}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                isMicOn
                  ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                  : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
              }`}
            >
              {isMicOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              <span>{isMicOn ? 'مایک کراوەیە' : 'کردنەوەی مایک'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsSpeakerMuted((prev) => !prev)}
              aria-label={isSpeakerMuted ? 'کردنەوەی دەنگی ژوور' : 'کپکردنی دەنگی ژوور'}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                isSpeakerMuted
                  ? 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                  : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
              }`}
            >
              {isSpeakerMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span>{isSpeakerMuted ? 'دەنگ کپە' : 'دەنگ'}</span>
            </button>
          </div>
        </div>

        {isMicOn && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-emerald-300">
              <span>ئاستی دەنگی مایکرۆفۆن</span>
              <span className="tabular-nums">{micLevel}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-100"
                style={{ width: `${micLevel}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2.5">
          {participants.map((p) => (
            <div
              key={p.id}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                p.isSpeaking
                  ? 'border-emerald-400 bg-emerald-500/15 text-white'
                  : 'border-white/10 bg-[#15202b] text-slate-200'
              }`}
            >
              {p.photoURL ? (
                <img
                  src={p.photoURL}
                  alt={p.name}
                  referrerPolicy="no-referrer"
                  className="h-6 w-6 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-[11px] font-bold text-emerald-300">
                  {p.name.slice(0, 1)}
                </span>
              )}
              <span className="max-w-[140px] truncate font-medium">{p.name}</span>
              {p.isMicOn ? (
                <Mic className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <MicOff className="h-3.5 w-3.5 text-slate-500" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Ephemeral Text Chat Area */}
      <div className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b152c]/80">
        <div className="border-b border-white/10 px-4 py-2.5 text-xs text-slate-400">
          چاتی ڕاستەوخۆ (کاتی — لەگەڵ چوونەدەرەوە نامێنێت)
        </div>

        <div className="h-64 space-y-3 overflow-y-auto p-4">
          {messages.length === 0 ? (
            <div className="flex h-full items-center justify-center text-center text-xs text-slate-400">
              هێشتا هیچ نامەیەک لەم دانیشتنەدا نەنێردراوە. سڵاوێک بنێرە!
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = msg.senderId === myClientId;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? 'items-start' : 'items-end'}`}
                >
                  <span className="mb-1 text-[11px] text-slate-400">{msg.senderName}</span>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                      isMine
                        ? 'border border-emerald-400/25 bg-emerald-500/20 text-emerald-50'
                        : 'border border-white/10 bg-[#15202b] text-slate-100'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSendChat} className="flex items-center gap-2 border-t border-white/10 p-3">
          <label htmlFor="study-room-chat-input" className="sr-only">
            نامەی چات
          </label>
          <input
            id="study-room-chat-input"
            type="text"
            value={chatInput}
            maxLength={CHAT_MESSAGE_MAX_LENGTH}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="نامەیەک بنووسە..."
            className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-white/15 bg-[#081024] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!chatInput.trim() || !wsConnected}
            aria-label="ناردنی نامە"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>ناردن</span>
          </button>
        </form>
      </div>
    </div>
  );
}
