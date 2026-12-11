export const match = {
  name: 'Sarajevo Rovers vs. Mostar City',
  date: 'Saturday, 9 January 2027 · 18:30',
  venue: 'Riverbank Arena'
};

export const sections = [
  { id: 'N', name: 'North Stand', price: 32, color: '#82bb9b', angle: Math.PI, depth: 16, span: 29 },
  { id: 'E', name: 'East Stand', price: 48, color: '#8baedf', angle: Math.PI / 2, depth: 23, span: 20 },
  { id: 'S', name: 'South Stand', price: 32, color: '#d3a36e', angle: 0, depth: 16, span: 29 },
  { id: 'W', name: 'West Stand', price: 48, color: '#bd9bd4', angle: -Math.PI / 2, depth: 23, span: 20 }
];

export const seats = sections.flatMap(section =>
  Array.from({ length: 60 }, (_, i) => {
    const row = Math.floor(i / 10);
    const number = i % 10 + 1;
    return {
      id: section.id + '-' + (row + 1) + '-' + number,
      section: section.id,
      row: row + 1,
      number,
      x: (number - 5.5) * section.span / 10 + (number > 5 ? .35 : -.35),
      y: .58 + row * .58,
      z: section.depth + .6 + row * 1.12,
      taken: (i * 13 + section.id.charCodeAt(0)) % 11 < 3
    };
  })
);

export function seatLabel(seat) {
  return 'Row ' + seat.row + ' · Seat ' + seat.number;
}
