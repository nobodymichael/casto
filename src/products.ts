export const goods = [
  ["Kruszon • Grom B20", 1100, 0x178ed0],
  ["Kruszon • Cement Moc", 960, 0xd94736],
  ["Kruszon • Zaprawa Mur 8", 820, 0xf2bd20],
  ["Kruszon • Równa 30", 900, 0x27bbbc],
  ["Płytexa • OSB Sęk", 650, 0xcd8944],
  ["Płytexa • GK Kreda", 740, 0x83a59b],
  ["Płytexa • Termik", 65, 0xeeeee8],
  ["Płytexa • Wełna Puch", 100, 0xffcb60],
  ["Kruszon • Blok Lekki", 680, 0xf5dfaa],
  ["Kruszon • Cegła Karmin", 980, 0xbd5030],
  ["Kruszon • Ziarno", 1050, 0xe89c34],
  ["Dębora • Skrzydło Runa", 360, 0xa96840],
  ["Dębora • Okno Świt", 290, 0x91bbcc],
  ["Europaleta", 25, 0xbb884a],
  ["Płytexa • Drabina Szczyt", 180, 0xa0abb4],
  ["Płytexa • Blacha Fala", 560, 0x72889a],
  ["Płytexa • Papa Noc", 430, 0x434956],
  ["Płytexa • OSB Sęk XXL", 920, 0xd69549],
  ["Dębora • Drzwi Runa", 540, 0x924e26],
  ["Kruszon • Beton • 64 worki", 1600, 0x1571cc],
  ["Barwiks • Farba Aqua Mat", 720, 0x02abb2],
  ["Barwiks • Grunt Wiąż", 480, 0xf79014],
] as const;
export const width = (i: number) =>
  i === 17 ? 2.5 : i === 18 ? 2.14 : [4, 5, 11, 14, 15].includes(i) ? 2 : 1.2;

export const brands = [
  ["◩", "DĘBORA", "Skrzydło Runa", "#643e29"],
  ["◆", "KRUSZON", "Beton Grom 20", "#004ba4"],
  ["◉", "BARWIKS", "Aqua Mat", "#036960"],
  ["▲", "PŁYTEXA", "Panel Sęk", "#994222"],
] as const;
