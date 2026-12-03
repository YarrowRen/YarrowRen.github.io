export interface Dialogue {
  name: string;
  everyday: readonly string[];
  day: string;
  night: string;
  weather: string;
  clue: string;
}

export const dialogue: Record<string, Dialogue> = {
  "akiba-maid": {
    name: "秋叶原女仆",
    everyday: [
      "欢迎回来，旅人大人！秋叶原的电波今天也是满格哦。",
      "这份传单背面画着一只机器人，猜猜它会不会泡咖啡？",
      "想看漫画的话，背包里也有秋叶原的逛店笔记。",
      "街机厅里传出的那段旋律，已经在我脑袋里循环一整天啦。",
      "今天的任务只有一个。慢一点走，记住喜欢的那条街。",
    ],
    day: "晴天的话，沿着高架去看看。阳光会把电车窗照得像一排小灯。",
    night: "月亮圆的时候，偶尔能看见骑扫把的魔法使掠过晴空塔哦。",
    weather: "哇，是花瓣还是雨点？站在檐下看过去，简直像动画的开场画面。",
    clue: "轻飘飘的气泡藏着漫画书，往电器街前面走两步就可能遇见。",
  },
  salaryman: {
    name: "提公文包的上班族",
    everyday: [
      "呼，刚改完一个边界 bug。沿河走两圈，脑袋总算清静了。",
      "以前在电车上总要回邮件，现在会给自己留一站看看窗外。",
      "那台机器里的热咖啡，是我撑过下午三点的秘密装备。",
      "公文包里还塞了一本没看完的书，哪天真能读完就好了。",
    ],
    day: "趁午休还有几分钟，去河边晒晒太阳吧。",
    night: "加班到这时才回家。听着八音盒慢慢走，今天也就没那么糟。",
    weather: "地砖有点滑，下班也不用急着赶最后几步。",
    clue: "一只小御守也许正在气泡里飘着。它比我手里的公文包轻多啦。",
  },
  "harbor-visitor": {
    name: "港口水手服少女",
    everyday: [
      "站在横滨港边，常能看到飞机拉出一条细细的白线。",
      "轮渡转过湾的时候，会留下两道交错的水纹，很好拍。",
      "要不要翻翻相册？同一座港口，阴天看起来完全是另一个地方。",
      "我的相机还有一格电，打算留给从海边开来的公交。",
    ],
    day: "海风把云吹散了，今天坐一班沿海公交一定特别舒服。",
    night: "看港口的红灯。每次亮起，都觉得像有人在远处挥手。",
    weather: "湿漉漉的石阶会把灯光倒着画一遍，记得看看脚边。",
    clue: "我听到过气泡里叮当一声，也许是弹珠汽水。",
  },
  "kimono-woman": {
    name: "和服女子",
    everyday: [
      "鸭川的风总是慢半拍。既然路过，不如抽一支御神签。",
      "在町屋门前闻到茶香时，我总会多站一会儿。",
      "走累了就在河边歇一歇，等下一阵风把柳枝吹动。",
      "你在这条路上遇到过喜欢的颜色吗？我喜欢石阶上的樱粉。",
    ],
    day: "午后的河水亮得很。去背街时，眼睛过一会儿才会习惯。",
    night: "这盏灯刚好能照见脚下的路，也刚好够认出老朋友。",
    weather: "落在石板上的声音很轻，和鸭川的五声古调意外合拍呢。",
    clue: "木屐看起来平常，气泡里那双的细带却是樱色的。",
  },
  "kimono-man": {
    name: "和服男子",
    everyday: [
      "相机留得住光线，像素里却还走得回当时的路。",
      "这条巷子清早能听见木门拉开的声音，下午就只剩水声。",
      "如果突然想读点什么，停下来选一篇，也算是旅行的一段。",
      "桥上开阔，桥下凉快。拍照我常选后者。",
    ],
    day: "屋檐的影子刚碰到河边，看来今天还早。",
    night: "相册里的京都胶片有一张月夜，你认得是在哪座桥上拍的吗？",
    weather: "走过落雪的町屋，好像连脚步都轻了一点。",
    clue: "一枚薄薄的绘马有时会装进气泡里，仔细看木纹就认得出。",
  },
  "osaka-local": {
    name: "大阪大哥",
    everyday: [
      "哟！章鱼烧刚出锅，别急着一口吞，会烫嘴的。",
      "那边来的是大阪烧的香味。你要是饿了，我完全理解。",
      "刚才身手不错嘛，差点以为自己在看红白机里的跳台关卡。",
      "散步累了就去买罐喝的，冰的越响，开起来越痛快。",
    ],
    day: "午饭吃过了没？走到通天阁，肚子自己就会告诉你答案。",
    night: "新世界的霓虹一亮，走路都跟着有节拍，别急着赶路呀。",
    weather: "有几滴雨没关系，章鱼烧店的暖帘底下总能躲一躲。",
    clue: "章鱼烧小摊边的气泡说不定藏着一份迷你版，记得伸手接。",
  },
};

export class Conversations {
  private visits = new Map<string, number>();
  lines(id: string, night: boolean, weather: string, complete: boolean) {
    const entry = dialogue[id];
    if (!entry) return;
    const count = this.visits.get(id) ?? 0;
    this.visits.set(id, count + 1);
    const context =
      weather !== "clear" && count % 3 !== 2
        ? entry.weather
        : count % 3 === 1 && !complete
          ? entry.clue
          : night
            ? entry.night
            : entry.day;
    return {
      name: entry.name,
      lines: [
        count % 2 === 0
          ? context
          : entry.everyday[count % entry.everyday.length],
        count % 2 === 0
          ? entry.everyday[count % entry.everyday.length]
          : context,
      ],
    };
  }
}
