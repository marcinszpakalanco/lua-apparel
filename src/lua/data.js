// The 30 sample concepts (names as in Figma 2.0). Every concept image shows a person in the outfit (Alan, Nov 24, 2026): the ten three-view
// sheets of the Figma section "Images", cut into front, side and back (public/outfits). Each outfit appears three times
// under another name; ids stay "00" to "29" so the rest of the prototype keeps its references.
export const SAMPLES = [
  {"id": "00", "name": "Linen blouse set", "gender": "women", "outfit": "02", "width": 520, "height": 887},
  {"id": "06", "name": "Navy military coat", "gender": "women", "outfit": "10", "width": 520, "height": 887},
  {"id": "12", "name": "Black slip dress", "gender": "women", "outfit": "06", "width": 520, "height": 887},
  {"id": "18", "name": "Half-zip sweatshirt set", "gender": "women", "outfit": "01", "width": 520, "height": 887},
  {"id": "24", "name": "Field jacket and ripped jeans", "gender": "women", "outfit": "09", "width": 520, "height": 887},
  {"id": "01", "name": "V-neck knit and jeans", "gender": "women", "outfit": "03", "width": 520, "height": 887},
  {"id": "07", "name": "Suede jacket and denim shorts", "gender": "women", "outfit": "07", "width": 520, "height": 887},
  {"id": "13", "name": "Shirt and pencil skirt", "gender": "women", "outfit": "05", "width": 520, "height": 887},
  {"id": "19", "name": "Cargo trousers and tank", "gender": "women", "outfit": "08", "width": 520, "height": 887},
  {"id": "25", "name": "Ribbed tank lounge set", "gender": "women", "outfit": "04", "width": 520, "height": 887},
  {"id": "02", "name": "Cream blouse and trousers", "gender": "women", "outfit": "02", "width": 520, "height": 887},
  {"id": "08", "name": "Double-breasted navy coat", "gender": "men", "outfit": "14", "width": 520, "height": 887},
  {"id": "14", "name": "Cowl-neck slip dress", "gender": "women", "outfit": "06", "width": 520, "height": 887},
  {"id": "20", "name": "Grey marl half-zip", "gender": "men", "outfit": "11", "width": 520, "height": 887},
  {"id": "26", "name": "Olive field jacket", "gender": "men", "outfit": "13", "width": 520, "height": 887},
  {"id": "03", "name": "Ribbed knit with crossbody", "gender": "women", "outfit": "03", "width": 520, "height": 887},
  {"id": "09", "name": "Festival suede jacket", "gender": "women", "outfit": "07", "width": 520, "height": 887},
  {"id": "15", "name": "Office pencil skirt look", "gender": "women", "outfit": "05", "width": 520, "height": 887},
  {"id": "21", "name": "Utility cargo set", "gender": "men", "outfit": "12", "width": 520, "height": 887},
  {"id": "27", "name": "Olive lounge trousers", "gender": "women", "outfit": "04", "width": 520, "height": 887},
  {"id": "04", "name": "Tie-waist trouser look", "gender": "women", "outfit": "02", "width": 520, "height": 887},
  {"id": "10", "name": "Denim coat and jeans", "gender": "women", "outfit": "10", "width": 520, "height": 887},
  {"id": "16", "name": "Evening slip dress", "gender": "women", "outfit": "06", "width": 520, "height": 887},
  {"id": "22", "name": "Relaxed sweatshirt and jeans", "gender": "women", "outfit": "01", "width": 520, "height": 887},
  {"id": "28", "name": "Scarf and field jacket", "gender": "women", "outfit": "09", "width": 520, "height": 887},
  {"id": "05", "name": "Everyday knit look", "gender": "women", "outfit": "03", "width": 520, "height": 887},
  {"id": "11", "name": "Cut-off shorts look", "gender": "women", "outfit": "07", "width": 520, "height": 887},
  {"id": "17", "name": "White shirt, black skirt", "gender": "women", "outfit": "05", "width": 520, "height": 887},
  {"id": "23", "name": "Trail cargo look", "gender": "women", "outfit": "08", "width": 520, "height": 887},
  {"id": "29", "name": "Soft jersey set", "gender": "women", "outfit": "04", "width": 520, "height": 887}
];

const OUTFIT = Object.fromEntries(SAMPLES.map((sample) => [sample.id, sample.outfit]));
// One view of a concept's outfit: front (the image of every card), side or back.
export const view = (id, side = 'front') => `${import.meta.env.BASE_URL}outfits/${OUTFIT[id] ?? '01'}-${side}.webp`;
export const image = (id) => view(id, 'front');
// The film of an outfit (the model walking, a 10 s loop), where one exists: the review plays it in place of the tri-view (Preview).
const FILMS = { '02': 'films/02-walk.mp4' };
export const film = (id) => (FILMS[OUTFIT[id]] ? `${import.meta.env.BASE_URL}${FILMS[OUTFIT[id]]}` : null);
// The tile background follows the outfit (Figma, Nov 24, 2026): a class that sets --lua-tint; the male sheets (11 to 14) carry their own background.
export const tint = (id) => `lua-tint lua-tint-${OUTFIT[id] ?? '01'}`;

// The grid shows 120 concepts so it really scrolls: the 30 samples four times, each round in another order.
// A repeated concept keeps its sample image and name; only its id differs.
const ROUNDS = 4;
export const CONCEPTS = Array.from({ length: ROUNDS }, (_, round) =>
  SAMPLES.map((_, i) => {
    const sample = round === 0 ? SAMPLES[i] : SAMPLES[(i * 7 + round * 11) % SAMPLES.length];
    return { ...sample, id: `${sample.id}-${round + 1}`, image: sample.id };
  }),
).flat();
