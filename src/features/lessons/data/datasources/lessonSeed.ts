import { toSeconds } from '@/shared/lib/time';
import { emptyYouTubeClip, newSentence, type Lesson, type Sentence } from '../../domain/entities/Lesson';
import { fillMissingEnds } from '../../domain/services/sentenceTiming';

const S = (t: string, zh: string, py: string, vi: string): Sentence => newSentence(toSeconds(t), null, zh, py, vi);
const timed = (arr: Sentence[], dur: string) => fillMissingEnds(arr, toSeconds(dur));

/** Dữ liệu mẫu lấy từ file thiết kế app. */
const FILE = { source: 'file' as const, youtube: emptyYouTubeClip() };

export const LESSON_SEED = (): Lesson[] => [
  {
    id: 'l-chaohoi', title: 'Chào hỏi lần đầu gặp mặt', cover: '你好！', topic: 'Hội thoại hằng ngày', hsk: 1, gradient: 0,
    duration: '00:48', listens: '16.5k', status: 'live', video: 'chao-hoi.mp4', ...FILE, level: 'Dễ · gợi ý pinyin',
    sentences: timed([
      S('00:01', '你好！', 'Nǐ hǎo!', 'Xin chào!'),
      S('00:04', '你好！你叫什么名字？', 'Nǐ hǎo! Nǐ jiào shénme míngzi?', 'Chào bạn! Bạn tên là gì?'),
      S('00:09', '我叫明安。你呢？', 'Wǒ jiào Míng Ān. Nǐ ne?', 'Tôi tên Minh An. Còn bạn?'),
      S('00:14', '我叫王丽。', 'Wǒ jiào Wáng Lì.', 'Tôi tên Vương Lệ.'),
      S('00:18', '认识你很高兴。', 'Rènshi nǐ hěn gāoxìng.', 'Rất vui được biết bạn.'),
      S('00:22', '我也很高兴。', 'Wǒ yě hěn gāoxìng.', 'Tôi cũng rất vui.'),
    ], '00:48'),
  },
  {
    id: 'l-hoigia', title: 'Hỏi giá ở cửa hàng', cover: '多少钱？', topic: 'Hội thoại hằng ngày', hsk: 1, gradient: 1,
    duration: '01:05', listens: '9.6k', status: 'live', video: 'hoi-gia.mp4', ...FILE, level: 'Vừa · gợi ý số chữ',
    sentences: timed([
      S('00:02', '你好，这个多少钱？', 'Nǐ hǎo, zhège duōshao qián?', 'Chào bạn, cái này bao nhiêu tiền?'),
      S('00:06', '十五块。', 'Shíwǔ kuài.', '15 tệ.'),
      S('00:09', '太贵了，便宜一点儿吧。', 'Tài guì le, piányi yìdiǎnr ba.', 'Đắt quá, rẻ chút đi.'),
      S('00:14', '十二块，怎么样？', "Shí'èr kuài, zěnmeyàng?", '12 tệ, được không?'),
      S('00:18', '好，我买两个。', 'Hǎo, wǒ mǎi liǎng gè.', 'Được, tôi mua hai cái.'),
      S('00:22', '一共二十四块。', 'Yígòng èrshísì kuài.', 'Tổng cộng 24 tệ.'),
      S('00:26', '可以用手机付钱吗？', 'Kěyǐ yòng shǒujī fù qián ma?', 'Trả bằng điện thoại được không?'),
      S('00:30', '可以，扫这里。', 'Kěyǐ, sǎo zhèlǐ.', 'Được, quét ở đây.'),
    ], '01:05'),
  },
  { id: 'l-taudien', title: 'Đi tàu điện ngầm', cover: '坐地铁', topic: 'Hội thoại hằng ngày', hsk: 2, gradient: 2, duration: '01:22', listens: '5.0k', status: 'live', video: 'tau-dien.mp4', ...FILE, level: 'Vừa · gợi ý số chữ', sentences: [] },
  { id: 'l-meocon', title: 'Mèo con đi câu cá', cover: '小猫钓鱼', topic: 'Truyện ngắn', hsk: 2, gradient: 3, duration: '02:10', listens: '12.1k', status: 'live', video: 'meo-con.mp4', ...FILE, level: 'Vừa · gợi ý số chữ', sentences: [] },
  { id: 'l-ruatho', title: 'Rùa và thỏ chạy thi', cover: '龟兔赛跑', topic: 'Truyện ngắn', hsk: 2, gradient: 4, duration: '02:45', listens: '8.4k', status: 'live', video: 'rua-tho.mp4', ...FILE, level: 'Vừa · gợi ý số chữ', sentences: [] },
  {
    id: 'l-omcay', title: 'Ôm cây đợi thỏ', cover: '守株待兔', topic: 'Truyện ngắn', hsk: 3, gradient: 5,
    duration: '03:02', listens: '4.7k', status: 'draft', video: 'om-cay.mp4', ...FILE, level: 'Khó · không gợi ý',
    sentences: timed([
      S('00:03', '古时候，宋国有一个农民。', 'Gǔ shíhou, Sòng guó yǒu yí gè nóngmín.', 'Ngày xưa, nước Tống có một người nông dân.'),
      S('00:09', '有一天，一只兔子撞在树上死了。', 'Yǒu yì tiān, yì zhī tùzi zhuàng zài shù shang sǐ le.', 'Một hôm, một con thỏ đâm vào gốc cây mà chết.'),
      S('00:16', '从此，他每天都守在树旁边。', 'Cóngcǐ, tā měitiān dōu shǒu zài shù pángbiān.', 'Từ đó, ngày nào anh ta cũng canh bên gốc cây.'),
      S('00:22', '可是，他再也没有等到兔子。', 'Kěshì, tā zài yě méiyǒu děngdào tùzi.', 'Nhưng anh ta không bao giờ đợi được con thỏ nào nữa.'),
    ], '03:02'),
  },
];
