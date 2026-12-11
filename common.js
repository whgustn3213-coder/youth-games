// 한마음 텔레파시: 진행 화면과 폰 화면이 같이 쓰는 부분
// 답은 무료 공개 중계 서버(MQTT)로 주고받아요. 방 번호가 다르면 다른 게임과 섞이지 않아요.
const HM = {
  // 0번: HiveMQ(마지막 상태를 기억해 줌), 1번: EMQX(예비). 둘 다 가입 없이 쓰는 무료 공개 서버
  // 폰이 들어올 진짜 주소 (발표 파일을 컴퓨터에서 바로 열었을 때도 QR은 이 주소로)
  SITE: 'https://whgustn3213-coder.github.io/youth-games/',
  BROKERS: ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt'],
  TEAMS: [
    { name: '1팀', color: '#D2352A' }, { name: '2팀', color: '#2350C8' }, { name: '3팀', color: '#E0A100' }, { name: '4팀', color: '#2E9E5B' },
    { name: '5팀', color: '#7B4BC8' }, { name: '6팀', color: '#E8762C' }, { name: '7팀', color: '#1A9AA8' }, { name: '8팀', color: '#D6457E' },
  ],
  topic: (code, k) => `ymhm/v1/${code}/${k}`,
  // 띄어쓰기·문장부호·대소문자 차이는 같은 답으로 봐요
  norm: s => String(s || '').toLowerCase().normalize('NFC').replace(/[\s.,!?~'"`·…\-_()\[\]]/g, ''),
  rid: (n = 6) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''),
  esc: s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  // 연결: 정해진 시간 안에 안 붙으면 실패로 알려 줘요
  connect(idx, { onUp, onDown, onMsg, timeout = 10000 }) {
    const c = mqtt.connect(HM.BROKERS[idx], { clientId: 'ymhm_' + HM.rid(10), clean: true, connectTimeout: timeout, reconnectPeriod: 2500, keepalive: 30 });
    let up = false;
    const t = setTimeout(() => { if (!up) { c.end(true); onDown && onDown('timeout'); } }, timeout + 500);
    c.on('connect', () => { up = true; clearTimeout(t); onUp && onUp(c); });
    c.on('offline', () => onDown && onDown('offline'));
    c.on('close', () => onDown && onDown('close'));
    c.on('message', (topic, buf) => { let m; try { m = JSON.parse(buf.toString()); } catch (e) { return; } onMsg && onMsg(topic, m); });
    return c;
  },
};
