import type { Vocab } from '../../domain/entities/Vocab';

/** Dữ liệu mẫu lấy từ file thiết kế app. */
export const VOCAB_SEED: Vocab[] = [
  {
    id: 'v-nihao', hz: '你好', py: 'nǐ hǎo', vi: 'xin chào', pos: 'Cụm từ', note: 'dùng khi gặp mặt', hsk: 1, ord: 1,
    status: 'live', audio: 'ni3hao3_f.m4a', hvg: '“ngươi tốt” → lời chào',
    chars: [
      { char: '你', hv: 'Nhĩ', mean: 'bạn, ngươi', parts: [{ c: '亻', name: 'nhân', mean: 'người' }, { c: '尔', name: 'nhĩ', mean: 'ngươi' }], memo: '**Người** mà mình gọi là **ngươi** → **bạn**.' },
      { char: '好', hv: 'Hảo', mean: 'tốt', parts: [{ c: '女', name: 'nữ', mean: 'phụ nữ' }, { c: '子', name: 'tử', mean: 'con' }], memo: '**Mẹ** bế **con** → điều **tốt**, **hay**.' },
    ],
    examples: [
      { zh: '你好，我叫明安。', py: 'Nǐ hǎo, wǒ jiào Míng Ān.', vi: 'Xin chào, tôi tên là Minh An.', note: '' },
      { zh: '老师，您好！', py: 'Lǎoshī, nín hǎo!', vi: 'Em chào thầy/cô ạ!', note: '您 (nín) là cách nói lịch sự của 你' },
    ],
  },
  {
    id: 'v-xuexi', hz: '学习', py: 'xuéxí', vi: 'học tập', pos: 'Động từ', note: 'học, học hỏi', hsk: 1, ord: 2,
    status: 'live', audio: 'xue2xi2_f.m4a', hvg: 'học và luyện tập',
    chars: [
      { char: '学', hv: 'Học', mean: 'học', parts: [], memo: '' },
      { char: '习', hv: 'Tập', mean: 'luyện tập', parts: [], memo: '' },
    ],
    examples: [{ zh: '我学习汉语。', py: 'Wǒ xuéxí Hànyǔ.', vi: 'Tôi học tiếng Trung.', note: '' }],
  },
  {
    id: 'v-xiexie', hz: '谢谢', py: 'xièxie', vi: 'cảm ơn', pos: 'Động từ', note: '', hsk: 1, ord: 3, status: 'live', audio: '', hvg: '',
    chars: [{ char: '谢', hv: 'Tạ', mean: 'cảm ơn', parts: [], memo: '' }],
    examples: [{ zh: '谢谢你！', py: 'Xièxie nǐ!', vi: 'Cảm ơn bạn!', note: '' }],
  },
  {
    id: 'v-duoshao', hz: '多少', py: 'duōshao', vi: 'bao nhiêu', pos: 'Đại từ', note: 'hỏi số lượng', hsk: 1, ord: 4, status: 'live', audio: '', hvg: 'nhiều ít → bao nhiêu',
    chars: [
      { char: '多', hv: 'Đa', mean: 'nhiều', parts: [], memo: '' },
      { char: '少', hv: 'Thiểu', mean: 'ít', parts: [], memo: '' },
    ],
    examples: [{ zh: '这个多少钱？', py: 'Zhège duōshao qián?', vi: 'Cái này bao nhiêu tiền?', note: '' }],
  },
  {
    id: 'v-qian', hz: '钱', py: 'qián', vi: 'tiền', pos: 'Danh từ', note: '', hsk: 1, ord: 5, status: 'live', audio: '', hvg: '',
    chars: [{ char: '钱', hv: 'Tiền', mean: 'tiền', parts: [{ c: '钅', name: 'kim', mean: 'kim loại' }, { c: '戋', name: 'tiên', mean: 'nhỏ' }], memo: 'Mẩu **kim loại** nhỏ → **tiền** xu.' }],
    examples: [],
  },
  {
    id: 'v-mai', hz: '买', py: 'mǎi', vi: 'mua', pos: 'Động từ', note: '', hsk: 1, ord: 6, status: 'draft', audio: '', hvg: '',
    chars: [{ char: '买', hv: 'Mãi', mean: 'mua', parts: [], memo: '' }],
    examples: [{ zh: '我买两个。', py: 'Wǒ mǎi liǎng gè.', vi: 'Tôi mua hai cái.', note: '' }],
  },
  { id: 'v-pengyou', hz: '朋友', py: 'péngyou', vi: 'bạn bè', pos: 'Danh từ', note: '', hsk: 1, ord: 7, status: 'draft', audio: '', hvg: '', chars: [], examples: [] },
  {
    id: 'v-pianyi', hz: '便宜', py: 'piányi', vi: 'rẻ', pos: 'Tính từ', note: '', hsk: 2, ord: 12, status: 'live', audio: '', hvg: '', chars: [],
    examples: [{ zh: '便宜一点儿吧。', py: 'Piányi yìdiǎnr ba.', vi: 'Rẻ chút đi.', note: '' }],
  },
];
