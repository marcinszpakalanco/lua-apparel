// The 30 sample concepts of the Figma screen 2.0 (images generated with Figma AI), in the order of its rows.
export const SAMPLES = [
  {
    "id": "00",
    "name": "Linen wrap dress",
    "gender": "women",
    "width": 500,
    "height": 771
  },
  {
    "id": "06",
    "name": "Tailored wool coat",
    "gender": "women",
    "width": 506,
    "height": 780
  },
  {
    "id": "12",
    "name": "Ribbed knit set",
    "gender": "women",
    "width": 512,
    "height": 813
  },
  {
    "id": "18",
    "name": "Silk slip skirt",
    "gender": "women",
    "width": 518,
    "height": 774
  },
  {
    "id": "24",
    "name": "Cotton poplin shirt",
    "gender": "men",
    "width": 524,
    "height": 665
  },
  {
    "id": "01",
    "name": "High-waist swim brief",
    "gender": "women",
    "width": 501,
    "height": 500
  },
  {
    "id": "07",
    "name": "Pleated trousers",
    "gender": "men",
    "width": 507,
    "height": 782
  },
  {
    "id": "13",
    "name": "Cropped denim jacket",
    "gender": "women",
    "width": 513,
    "height": 628
  },
  {
    "id": "19",
    "name": "Merino turtleneck",
    "gender": "men",
    "width": 519,
    "height": 659
  },
  {
    "id": "25",
    "name": "Leather belt",
    "gender": "unisex",
    "width": 525,
    "height": 500
  },
  {
    "id": "02",
    "name": "Structured blazer",
    "gender": "women",
    "width": 502,
    "height": 661
  },
  {
    "id": "08",
    "name": "Jersey midi dress",
    "gender": "women",
    "width": 508,
    "height": 783
  },
  {
    "id": "14",
    "name": "Canvas tote",
    "gender": "unisex",
    "width": 514,
    "height": 559
  },
  {
    "id": "20",
    "name": "Relaxed chino",
    "gender": "men",
    "width": 520,
    "height": 802
  },
  {
    "id": "26",
    "name": "One-piece swimsuit",
    "gender": "women",
    "width": 526,
    "height": 692
  },
  {
    "id": "03",
    "name": "Navy trench coat",
    "gender": "women",
    "width": 503,
    "height": 731
  },
  {
    "id": "09",
    "name": "Wide-leg linen trousers",
    "gender": "women",
    "width": 509,
    "height": 739
  },
  {
    "id": "15",
    "name": "Cashmere cardigan",
    "gender": "women",
    "width": 515,
    "height": 566
  },
  {
    "id": "21",
    "name": "Pleated midi skirt",
    "gender": "women",
    "width": 521,
    "height": 757
  },
  {
    "id": "27",
    "name": "Oxford shirt",
    "gender": "men",
    "width": 527,
    "height": 579
  },
  {
    "id": "04",
    "name": "Triangle bikini top",
    "gender": "women",
    "width": 504,
    "height": 505
  },
  {
    "id": "10",
    "name": "Wool overshirt",
    "gender": "men",
    "width": 510,
    "height": 561
  },
  {
    "id": "16",
    "name": "Leather handbag",
    "gender": "women",
    "width": 516,
    "height": 517
  },
  {
    "id": "22",
    "name": "Suede loafers",
    "gender": "men",
    "width": 522,
    "height": 574
  },
  {
    "id": "28",
    "name": "Cable-knit vest",
    "gender": "women",
    "width": 528,
    "height": 529
  },
  {
    "id": "05",
    "name": "Belted shirt dress",
    "gender": "women",
    "width": 505,
    "height": 733
  },
  {
    "id": "11",
    "name": "Cargo trousers",
    "gender": "men",
    "width": 511,
    "height": 742
  },
  {
    "id": "17",
    "name": "Silk blouse",
    "gender": "women",
    "width": 517,
    "height": 568
  },
  {
    "id": "23",
    "name": "Quilted jacket",
    "gender": "men",
    "width": 523,
    "height": 524
  },
  {
    "id": "29",
    "name": "Linen shorts",
    "gender": "women",
    "width": 529,
    "height": 581
  }
];

export const image = (id) => `${import.meta.env.BASE_URL}concepts/${id}.jpg`;

// The grid shows 120 concepts so it really scrolls: the 30 samples four times, each round in another order.
// A repeated concept keeps its sample image and name; only its id differs.
const ROUNDS = 4;
export const CONCEPTS = Array.from({ length: ROUNDS }, (_, round) =>
  SAMPLES.map((_, i) => {
    const sample = round === 0 ? SAMPLES[i] : SAMPLES[(i * 7 + round * 11) % SAMPLES.length];
    return { ...sample, id: `${sample.id}-${round + 1}`, image: sample.id };
  }),
).flat();
