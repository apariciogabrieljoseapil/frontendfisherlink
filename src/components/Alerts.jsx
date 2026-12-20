import { useEffect, useRef } from 'react';
import { getTiming } from '../utils';

// Put an alarm sound at public/assets/sos.mp3 (optional - if the file is missing, nothing breaks)
const SOS_SOUND = '/assets/sos.mp3';

export function SosAlerts({ stations }) {
  // senders that already had an active SOS on the previous poll (null = first load)
  const seen = useRef(null);

  useEffect(() => {
    const active = new Set(stations.filter((s) => s.sos_status === 1).map((s) => s.sender));
    const previous = seen.current;
    seen.current = active;
    if (previous === null) return; // don't beep for SOS that was already open at page load
    if ([...active].some((sender) => !previous.has(sender))) {
      new Audio(SOS_SOUND).play().catch(() => {}); // browsers block audio until the user has clicked once
    }
  }, [stations]);

  const items = stations
    .map((s) => {
      const sos = s.sos_status === 1;
      const help = s.help_status === 1;
      const notFound = s.not_found_status === 1;
      const packets = s.sos_packet_count > 1 ? ` (${s.sos_packet_count} packets)` : '';
      if (sos && !help) return { sender: s.sender, label: 'SOS', extra: packets, bg: '#8b0000' };
      if (help) return { sender: s.sender, label: 'Help on the Way', extra: '', bg: '#28a745' };
      if (notFound) return { sender: s.sender, label: 'Not Found', extra: '', bg: '#555' };
      return null;
    })
    .filter(Boolean);

  if (!items.length) return null;
  return (
    <div id="sosAlertContainer" className="sos-container">
      {items.map((i) => (
        <div key={i.sender} className="sosAlert" style={{ background: i.bg }}>
          {i.label}: <strong>{i.sender}</strong>{i.extra}
        </div>
      ))}
    </div>
  );
}

export function DelayWarnings({ stations, now }) {
  const phone = window.innerWidth <= 600;
  const startTop = phone ? 72 : 90;
  const step = phone ? 54 : 64;

  const delayed = stations
    .map((s) => ({ sender: s.sender, ...getTiming(s, now) }))
    .filter((t) => t.isDelayed);

  return delayed.map((t, index) => (
    <div key={t.sender} className="delay-alert" style={{ top: index * step + startTop }}>
      {phone
        ? <>Delay: <strong>{t.sender}</strong> inactive {Math.floor(t.timeGapMinutes)} min</>
        : <>Delay: <strong>{t.sender}</strong> has been inactive for {Math.floor(t.timeGapMinutes)} minutes!</>}
    </div>
  ));
}