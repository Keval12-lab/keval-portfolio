# Keval Rathod — IT Infrastructure & Network Support

React + TypeScript + Vite, GSAP entrance/scroll motion, original Blender/Cycles artwork and on-demand Three.js model inspection with an accessible rendered fallback. The illustrated equipment and topology are not photographs or diagrams of actual employers. Career numbers and coursework retain the supplied résumé and professional history. Project diagrams are conceptual; public demos and individual repository links are used where available.

## Run
`npm ci`, then `npm run build`, `npm run preview`. `npm run test` runs the browser tests with Playwright. The build reconstructs original binary assets from the versioned base64 transport in assets-pack (needed for text-only repository upload); no network, secret or API is needed to reconstruct the artwork. The editable original .blend and creation scripts are included in that archive. The existing résumé, employer logos, badges and KR SVG are copied from repository root.

Vercel follows main, builds with npm ci, and publishes dist. The heavy 3D renderer and compressed mesh are fetched only when requested. The existing /development.html URL is retained.
