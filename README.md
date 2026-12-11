# Touchline · Stadium Tickets

A React and Three.js demo for choosing a football seat. The stadium, teams and match are fictional.

## Run locally

Use Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the Local URL from the terminal. Run `npm run build` to create a production build.

## Try it

1. Drag the stadium to rotate it, then select a stand on the model or in the booking panel.
2. Select an open seat on the model or in the seat grid. The camera moves to that seat and faces the pitch.
3. Confirm a demo ticket. Open **My tickets** to see the ticket again.

The camera and the seat grid share a seating model. Demo tickets are saved in local storage in the same browser. This is a local prototype without real payments or shared availability. The seat picker remains usable if WebGL is unavailable. Enable reduced motion in your system settings to skip camera animations.

## Code

- `src/main.jsx` manages seat selection and demo bookings.
- `src/Stadium.jsx` builds the 3D stadium, handles clicks and moves the camera.
- `src/seating.js` defines the match, stands and seat inventory.
- `src/style.css` styles the booking page.
