import React from 'react';

// Serenity icons at their placed size: stroke 1.25 at 16 (1.75 bold), 1.5 at 20 (chapter 10 § Icons).
const Icon = ({ size, children, ...props }) => (
  <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    {children}
  </svg>
);

export const IconClose = () => <Icon size={16} strokeWidth="1.25"><path d="M4 4L12 12M12 4L4 12" /></Icon>;
export const IconCheck = () => <Icon size={16} strokeWidth="1.75"><path d="M3 8.2L6.4 11.45L13 4.6" /></Icon>;
export const IconExternalLink = () => <Icon size={16} strokeWidth="1.25"><path d="M13.33 7.63V2.67H8.37M13.33 2.67L8 8M5.26 4H4C3.26 4 2.67 4.6 2.67 5.33V12C2.67 12.74 3.26 13.33 4 13.33H10.67C11.4 13.33 12 12.74 12 12V10.74" /></Icon>;
export const IconChevronLeft = () => <Icon size={20} strokeWidth="1.5"><path d="M12.5 5L7.5 10L12.5 15" /></Icon>;
export const IconPage = () => <Icon size={20} strokeWidth="1.5"><path d="M7.08 14.79H10.42M12 2.83V5.08C12 5.78 12.56 6.33 13.25 6.33H15.5M7.08 8.96H12.92M7.08 11.88H12.92M7.92 2.5H11.41C11.58 2.5 11.73 2.57 11.85 2.68L15.65 6.48C15.77 6.6 15.83 6.76 15.83 6.93V13.75C15.83 16.75 15.08 17.5 12.08 17.5H7.92C4.92 17.5 4.17 16.75 4.17 13.75V6.25C4.17 3.25 4.92 2.5 7.92 2.5Z" /></Icon>;
export const IconReload = () => <Icon size={20} strokeWidth="1.5"><path d="M15.05 7.92C16.37 10.2 15.99 13.09 14.12 14.96C12.26 16.83 9.37 17.21 7.08 15.88C4.8 14.57 3.68 11.88 4.37 9.33C5.05 6.78 7.36 5 10 5M8.09 7.98L10 5L7.02 3.09" /></Icon>;
export const IconTabs = () => <Icon size={20} strokeWidth="1.5"><path d="M4.17 12.5C3.39 12.5 3 12.5 2.7 12.37C2.29 12.2 1.96 11.88 1.79 11.47C1.67 11.16 1.67 10.78 1.67 10V4.33C1.67 3.4 1.67 2.93 1.85 2.58C2.01 2.26 2.26 2.01 2.58 1.85C2.93 1.67 3.4 1.67 4.33 1.67H10C10.78 1.67 11.16 1.67 11.47 1.79C11.88 1.96 12.2 2.29 12.37 2.7C12.5 3 12.5 3.39 12.5 4.17M10.17 18.33H15.67C16.6 18.33 17.07 18.33 17.42 18.15C17.74 17.99 17.99 17.74 18.15 17.42C18.33 17.07 18.33 16.6 18.33 15.67V10.17C18.33 9.23 18.33 8.77 18.15 8.41C17.99 8.1 17.74 7.84 17.42 7.68C17.07 7.5 16.6 7.5 15.67 7.5H10.17C9.23 7.5 8.77 7.5 8.41 7.68C8.1 7.84 7.84 8.1 7.68 8.41C7.5 8.77 7.5 9.23 7.5 10.17V15.67C7.5 16.6 7.5 17.07 7.68 17.42C7.84 17.74 8.1 17.99 8.41 18.15C8.77 18.33 9.23 18.33 10.17 18.33Z" /></Icon>;

// The right side of the iOS status bar, as on Serenity StatusBar (device iphone): signal, Wi-Fi, battery.
const Signal = () => <path d="M0 9.23C0 8.32 .74 7.58 1.65 7.58C2.55 7.58 3.29 8.32 3.29 9.23V10.69C3.29 11.6 2.55 12.33 1.65 12.33C.74 12.33 0 11.6 0 10.69ZM5.35 7C5.35 6.1 6.09 5.36 7 5.36C7.9 5.36 8.64 6.1 8.64 7V10.69C8.64 11.6 7.9 12.33 7 12.33C6.09 12.33 5.35 11.6 5.35 10.69ZM10.7 4.43C10.7 3.53 11.44 2.79 12.35 2.79C13.25 2.79 13.99 3.53 13.99 4.43V10.68C13.99 11.59 13.25 12.32 12.35 12.32C11.44 12.32 10.7 11.59 10.7 10.68ZM16.04 1.64C16.04 .74 16.78 0 17.69 0C18.59 0 19.33 .74 19.33 1.64V10.69C19.33 11.6 18.59 12.33 17.69 12.33C16.78 12.33 16.04 11.6 16.04 10.69Z" />;
const Wifi = () => <path fillRule="evenodd" d="M.36 4.77C.78 5.2 1.43 5.13 1.96 4.66C3.71 3.08 5.9 2.27 8.34 2.27C10.78 2.27 12.97 3.11 14.71 4.66C15.23 5.14 15.88 5.19 16.31 4.77C16.74 4.33 16.8 3.66 16.36 3.19C14.51 1.31 11.49 0 8.34 0C5.18 0 2.15 1.32 .31 3.2C-.13 3.66 -.08 4.33 .36 4.78ZM3.4 7.86C3.89 8.33 4.5 8.28 5.04 7.84C5.93 7.14 7.12 6.65 8.34 6.67C9.54 6.67 10.73 7.14 11.63 7.85C12.17 8.29 12.81 8.32 13.28 7.85C13.74 7.38 13.81 6.67 13.33 6.22C12.13 5.15 10.33 4.4 8.35 4.4C6.36 4.4 4.55 5.15 3.37 6.22C2.95 6.62 2.86 7.3 3.42 7.86ZM7.52 11.95C8.05 12.46 8.61 12.46 9.14 11.95L10.14 10.99C10.67 10.48 10.78 9.82 10.17 9.38C9.67 9.02 9.03 8.79 8.34 8.79C7.65 8.79 6.99 9.02 6.5 9.39C5.9 9.82 6.02 10.49 6.55 10.99Z" />;
const Battery = () => <path d="M4.3 0H20.7C22.1 0 22.6 .1 23.2 .46C23.75 .77 24.2 1.22 24.5 1.76C24.86 2.4 25 3 25 4.3V8.7C25 10 24.86 10.6 24.5 11.24C24.2 11.78 23.75 12.23 23.2 12.54C22.6 12.9 22.1 13 20.7 13H4.3C2.9 13 2.4 12.9 1.8 12.54C1.25 12.23 .8 11.78 .5 11.24C.14 10.6 0 10 0 8.7V4.3C0 3 .14 2.4 .5 1.76C.8 1.22 1.25 .77 1.8 .46C2.4 .1 2.9 0 4.3 0ZM26 4.32V8.33C26.4 8.22 27.33 7.33 27.33 6.32C27.33 5.32 26.4 4.43 26 4.32Z" />;

export function StatusBar({ device }) {
  const glyph = (w, h, part) => <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="currentColor">{part}</svg>;
  return (
    <div className="srn-proto-status" data-device={device} aria-hidden="true">
      {device === 'phone' ? (
        <>
          <span className="srn-proto-status-side">9:41</span>
          <span className="srn-proto-status-island" />
          <span className="srn-proto-status-side">{glyph(20, 13, <Signal />)}{glyph(17, 13, <Wifi />)}{glyph(28, 13, <Battery />)}</span>
        </>
      ) : (
        <>
          <span>9:41 AM</span><span className="srn-proto-status-date">Wed Apr 1</span>
          {glyph(17, 13, <Wifi />)}<span>100%</span>{glyph(28, 13, <Battery />)}
        </>
      )}
    </div>
  );
}
