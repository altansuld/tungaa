export interface Gift {
  title: string;
  message: string;
  /** Left edge, ground line and size, in the scene's SVG units. */
  x: number;
  ground: number;
  width: number;
  height: number;
  box: string;
  shade: string;
  ribbon: string;
}

/** How many presents a visitor may open; the rest then disappear. Starts over on refresh. */
export const PICKS = 3;

export const GIFTS: readonly Gift[] = [
  {
    title: 'Эрүүл энх',
    message: 'Урт хурал бүрийн дараа ч эрч хүчтэй байж, 2027 оны өглөө бүрийг амарсан, тэнхээтэй угтаарай.',
    x: 4, ground: 888, width: 72, height: 56, box: '#f0b541', shade: '#b97a1f', ribbon: '#c21d2e',
  },
  {
    title: 'Зориг',
    message: 'Хамгийн чухал мөчид бат зогсож, хэзээ ч ганцаараа үлдэхгүй байх болтугай.',
    x: 122, ground: 893, width: 64, height: 44, box: '#c21d2e', shade: '#8d1021', ribbon: '#fff4e6',
  },
  {
    title: 'Мэргэн ухаан',
    message: 'Үнэн эрт тодорч, хэцүү шийдвэр бүрийн хариу хэрэгтэй үед чинь тодорхой болох болтугай.',
    x: 226, ground: 890, width: 72, height: 54, box: '#1d6853', shade: '#0f4335', ribbon: '#ffd98a',
  },
  {
    title: 'Амар амгалан',
    message: 'Үйлс бүр нь саадгүй, үйл хэрэг нь амжилттай жилийн турш шөнө бүр тайван нойрсоорой.',
    x: 314, ground: 894, width: 62, height: 44, box: '#2b5c8a', shade: '#1b3d60', ribbon: '#ffd98a',
  },
  {
    title: 'Үнэнч нөхөд',
    message: 'Үнэнч хамт олон, сайн найзууд чинь хэцүү өдөр ч, баярын мөчид ч үргэлж хажууд чинь байх болтугай.',
    x: 424, ground: 894, width: 62, height: 44, box: '#e0673f', shade: '#a8431f', ribbon: '#fff4e6',
  },
  {
    title: 'Шударга ёс',
    message: 'Гарт чинь буй дэнс үргэлж зөвийн талд тогтож, хүмүүс чамд талархаж явах болтугай.',
    x: 528, ground: 866, width: 76, height: 64, box: '#c21d2e', shade: '#8d1021', ribbon: '#ffd98a',
  },
  {
    title: 'Гэр бүлийн аз жаргал',
    message: 'Орой бүр чинь чөлөөтэй, ширээ чинь дэлгэр, гэр чинь хайртай хүмүүсийн чинь инээдээр дүүрэн байх болтугай.',
    x: 618, ground: 884, width: 82, height: 72, box: '#fff4e6', shade: '#dcb3aa', ribbon: '#1d6853',
  },
  {
    title: 'Амжилт',
    message: 'Аз хийморь үүд хаалгыг чинь нээж, хөдөлмөр чинь зохих хүндлэл, шагналаа авчрах болтугай.',
    x: 714, ground: 868, width: 72, height: 58, box: '#7d3a63', shade: '#542241', ribbon: '#ffe3a0',
  },
];
