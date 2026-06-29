const DEFAULT_DATA = [
  {
    date: "7月4日（周五）", isArrival: true,
    timeLabel: "抵达", timeIcon: "\u{1F684}", time: "21:39", timeDesc: "抵达许昌站",
    city: "许昌", cityCoord: [34.0216, 113.8225],
    markerCoord: [34.0216, 113.8225], markerLabel: "许昌 · 胖东来天使城",
    image: "https://images.unsplash.com/photo-1529921879218-7ec3c6a7b358?w=800&h=300&fit=crop&crop=center",
    activities: [
      { time: "21:39", desc: "抵达许昌站，打车入住市区酒店（靠近胖东来天使城）" }
    ],
    accommodation: "许昌"
  },
  {
    date: "7月5日（周六）", isArrival: false,
    timeLabel: "起床", timeIcon: "☀️", time: "10:00", timeDesc: "起床",
    city: "洛阳", cityCoord: [34.6197, 112.4539],
    markerCoord: [34.5595, 112.4688], markerLabel: "洛阳 · 龙门石窟",
    image: "https://images.unsplash.com/photo-1566374225604-7bc8b7dbb5c5?w=800&h=300&fit=crop&crop=center",
    activities: [
      { time: "10:30-12:00", desc: "逛胖东来天使城，解决早午餐" },
      { time: "12:00", desc: "打车去许昌东站" },
      { time: "14:10-15:01", desc: "高铁 G2203 许昌东 - 洛阳龙门" },
      { time: "15:30", desc: "入住龙门石窟附近酒店，休息" },
      { time: "17:00", desc: "出发去龙门石窟，等待亮灯看夜景" },
      { time: "晚上", desc: "龙门附近用餐" }
    ],
    accommodation: "洛阳"
  },
  {
    date: "7月6日（周日）", isArrival: false,
    timeLabel: "起床", timeIcon: "☀️", time: "10:00", timeDesc: "起床",
    city: "洛阳", cityCoord: [34.6197, 112.4539],
    markerCoord: [34.7387, 112.6082], markerLabel: "洛阳 · 白马寺",
    image: "https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=800&h=300&fit=crop&crop=center",
    activities: [
      { time: "上午", desc: "白马寺" },
      { time: "中午", desc: "回市区吃洛阳水席" },
      { time: "14:30-16:30", desc: "酒店午休" },
      { time: "17:00", desc: "应天门 + 明堂天堂看夜景" },
      { time: "晚上", desc: "十字街夜市" }
    ],
    accommodation: "洛阳"
  },
  {
    date: "7月7日（周一）", isArrival: false,
    timeLabel: "起床", timeIcon: "☀️", time: "9:30", timeDesc: "起床",
    city: "郑州", cityCoord: [34.7466, 113.6253],
    markerCoord: [34.7745, 113.7482], markerLabel: "郑州 · 郑东新区CBD",
    image: "https://images.unsplash.com/photo-1548919973-5cef591cdbc9?w=800&h=300&fit=crop&crop=center",
    activities: [
      { time: "上午", desc: "退房早餐" },
      { time: "11:45-12:22", desc: "高铁 G7944 洛阳龙门 - 郑州东" },
      { time: "12:30", desc: "入住郑东新区CBD酒店，午饭" },
      { time: "下午", desc: "休息" },
      { time: "傍晚", desc: "可选文创园 / 大观音寺 / 如意湖散步" },
      { time: "晚上", desc: "自由休息" }
    ],
    accommodation: "郑州"
  },
  {
    date: "7月8日（周二）", isArrival: false,
    timeLabel: "起床", timeIcon: "☀️", time: "10:00", timeDesc: "起床",
    city: "郑州", cityCoord: [34.7466, 113.6253],
    markerCoord: [34.7778, 113.7456], markerLabel: "郑州 · 金融岛",
    image: "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=800&h=300&fit=crop&crop=center",
    activities: [
      { time: "上午", desc: "金融岛拍照" },
      { time: "中午", desc: "午饭" },
      { time: "13:30", desc: "蝶湖森林公园" },
      { time: "15:00", desc: "打车去新郑机场" },
      { time: "晚上", desc: "22:00 航班返程" }
    ],
    accommodation: "返程 ✈️"
  }
];

const EXTRA_MARKERS = [
  { coord: [34.0216, 113.8225], label: "胖东来天使城", day: 0 },
  { coord: [34.5595, 112.4688], label: "龙门石窟", day: 1 },
  { coord: [34.7387, 112.6082], label: "白马寺", day: 2 },
  { coord: [34.6853, 112.4623], label: "应天门", day: 2 },
  { coord: [34.6814, 112.4710], label: "十字街夜市", day: 2 },
  { coord: [34.7745, 113.7482], label: "郑东新区CBD", day: 3 },
  { coord: [34.7712, 113.7208], label: "大观音寺", day: 3 },
  { coord: [34.7756, 113.7489], label: "如意湖", day: 3 },
  { coord: [34.7778, 113.7456], label: "金融岛", day: 4 },
  { coord: [34.7189, 113.7402], label: "蝶湖森林公园", day: 4 },
  { coord: [34.5197, 113.8407], label: "新郑机场", day: 4 },
  { coord: [34.0188, 113.8697], label: "许昌东站", day: 0 },
  { coord: [34.5514, 112.4560], label: "洛阳龙门站", day: 1 },
  { coord: [34.7604, 113.7732], label: "郑州东站", day: 3 }
];

const DAY_COLORS = ['#c46b4a', '#6b8b6f', '#c4843e', '#5b7fa5', '#8b6b9e'];

module.exports = { DEFAULT_DATA, EXTRA_MARKERS, DAY_COLORS };
