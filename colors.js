/**
 * Farbsystem für den Weihnachtsbaumschmuck
 * Unterstützt 7 Farben inkl. metallischer Farbverläufe für Gold und Silber.
 */
export const COLORS = [
  {
    id: 'red',
    name: 'Rot',
    singular: 'rote',
    plural: 'roten',
    main: '#e63946',
    light: '#ff8fa3',
    dark: '#9b1d26',
    swatchCss: 'radial-gradient(circle at 30% 30%, #ff8fa3, #e63946 60%, #9b1d26)'
  },
  {
    id: 'gold',
    name: 'Gold',
    singular: 'goldene',
    plural: 'goldenen',
    main: '#f4a226',
    light: '#fff3b0',
    dark: '#b06d09',
    metallic: true,
    swatchCss: 'linear-gradient(135deg, #fff3b0 0%, #f7b801 45%, #b06d09 100%)'
  },
  {
    id: 'silver',
    name: 'Silber',
    singular: 'silberne',
    plural: 'silbernen',
    main: '#cfd8dc',
    light: '#ffffff',
    dark: '#78909c',
    metallic: true,
    swatchCss: 'linear-gradient(135deg, #ffffff 0%, #cfd8dc 50%, #78909c 100%)'
  },
  {
    id: 'yellow',
    name: 'Gelb',
    singular: 'gelbe',
    plural: 'gelben',
    main: '#ffd166',
    light: '#fff9d6',
    dark: '#d49b17',
    swatchCss: 'radial-gradient(circle at 30% 30%, #fff9d6, #ffd166 65%, #d49b17)'
  },
  {
    id: 'green',
    name: 'Grün',
    singular: 'grüne',
    plural: 'grünen',
    main: '#2ec4b6',
    light: '#9bf6ff',
    dark: '#16796f',
    swatchCss: 'radial-gradient(circle at 30% 30%, #a8f5e8, #2a9d8f 62%, #175c54)'
  },
  {
    id: 'blue',
    name: 'Blau',
    singular: 'blaue',
    plural: 'blauen',
    main: '#3a86ff',
    light: '#a2d2ff',
    dark: '#1d4ed8',
    swatchCss: 'radial-gradient(circle at 30% 30%, #a2d2ff, #3a86ff 62%, #1d4ed8)'
  },
  {
    id: 'white',
    name: 'Weiß',
    singular: 'weiße',
    plural: 'weißen',
    main: '#f8fafc',
    light: '#ffffff',
    dark: '#cbd5e1',
    swatchCss: 'radial-gradient(circle at 30% 30%, #ffffff, #f1f5f9 65%, #cbd5e1)'
  }
];

export function getColorById(id) {
  return COLORS.find((c) => c.id === id) || COLORS[0];
}
