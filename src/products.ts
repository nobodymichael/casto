export const goods=[
['Beton B20',1100,0x178ed0],['Cement',960,0xd94736],['Zaprawa',820,0xf2bd20],['Wylewka',900,0x27bbbc],['OSB',650,0xcd8944],['Płyty GK',740,0x83a59b],['Styropian',65,0xeeeee8],['Wełna',100,0xffcb60],['Ytong',680,0xf5dfaa],['Cegły',980,0xbd5030],['Piasek',1050,0xe89c34],['Drzwi',360,0xa96840],['Okna',290,0x91bbcc],['Europaleta',25,0xbb884a],['Drabiny',180,0xa0abb4],['Blacha',560,0x72889a],['Papa',430,0x434956]
] as const
export const width=(i:number)=>[4,5,11,14,15].includes(i)?2:1.2
