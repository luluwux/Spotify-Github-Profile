

import { SuccessResponse } from '../types';

const SpotifyLogo = (x: number, y: number) => `
<svg x="${x}" y="${y}" width="24" height="24" viewBox="0 0 512 511.991">
    <path fill="#fff" fill-rule="nonzero" d="M255.998.003C114.616.003 0 114.616 0 255.997c0 141.385 114.616 255.994 255.998 255.994C397.395 511.991 512 397.386 512 255.997 512 114.624 397.395.015 255.994.015l.004-.015v.003zm117.4 369.22c-4.585 7.519-14.427 9.908-21.949 5.288-60.104-36.714-135.771-45.027-224.882-24.668-8.587 1.954-17.146-3.425-19.104-12.015-1.967-8.591 3.394-17.15 12.003-19.104 97.518-22.28 181.164-12.688 248.645 28.55 7.522 4.616 9.907 14.427 5.288 21.95l-.001-.001zm31.335-69.703c-5.779 9.389-18.067 12.353-27.452 6.578-68.813-42.298-173.703-54.548-255.096-29.837-10.556 3.187-21.704-2.761-24.906-13.298-3.18-10.556 2.772-21.68 13.309-24.891 92.971-28.208 208.551-14.546 287.574 34.015 9.385 5.779 12.35 18.067 6.575 27.441v-.004l-.004-.004zm2.692-72.584c-82.511-49.006-218.635-53.51-297.409-29.603-12.649 3.837-26.027-3.302-29.86-15.955-3.832-12.656 3.303-26.023 15.96-29.867 90.428-27.452 240.753-22.149 335.747 34.245 11.401 6.754 15.133 21.446 8.375 32.809-6.728 11.378-21.462 15.13-32.802 8.371h-.011z" />
</svg>`;

export function EliteThemeOn(data: SuccessResponse, logo: boolean, imageBase64: string): string {
    const progressPercent = (data.progress_ms / data.duration_ms);
    const progressBarWidth = 485 * progressPercent;

    return `
    <svg width="720" height="180" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
        <defs>
            <filter id="blur-effect">
                <feGaussianBlur in="SourceGraphic" stdDeviation="3" />
            </filter>
            <clipPath id="rounded-card">
                <rect width="720" height="180" rx="15"/>
            </clipPath>
        </defs>
        <style>
            .main { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"; }
            .song { font-size: 28px; font-weight: 700; fill: #fff; }
            .artist { font-size: 16px; fill: #D3D3D3; }
            .time { font-size: 14px; fill: #D3D3D3; }
        </style>

        <g clip-path="url(#rounded-card)">
            <image href="${imageBase64}" width="720" height="180" preserveAspectRatio="xMidYMid slice" filter="url(#blur-effect)" />
            <rect width="720" height="180" fill="rgba(0, 0, 0, 0.5)" />

            ${logo ? SpotifyLogo(348, 20) : ''}

            <text x="50%" y="80" text-anchor="middle" class="main song">${data.song}</text>
            <text x="50%" y="110" text-anchor="middle" class="main artist">${data.artists[0].name}</text>

            <text x="55" y="135" class="main time">${data.progress.from}</text>
            <text x="665" y="135" text-anchor="end" class="main time">${data.progress.to}</text>

            <rect x="115" y="130" width="485" height="4" fill="#6a625e" rx="3"/>
            <rect x="115" y="130" width="${progressBarWidth}" height="4" fill="#fff" rx="3"/>
        </g>
    </svg>`;
}

export function EliteThemeOff(logo: boolean, message: string = "I'm currently offline"): string {
    return `
    <svg width="720" height="180" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <clipPath id="rounded-card">
                <rect width="720" height="180" rx="15"/>
            </clipPath>
        </defs>
        <style>
            .message {
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji";
                font-size: 26px;
                font-weight: 600;
                fill: #fff;
            }
        </style>
        <g clip-path="url(#rounded-card)">
            <rect width="720" height="180" fill="#121212"/>
            ${logo ? SpotifyLogo(348, 30) : ''}
            <text x="50%" y="105" text-anchor="middle" class="message">${message}</text>
        </g>
    </svg>`;
}
