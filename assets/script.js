// 轻量交互脚本：导航、轮播、筛选、回到顶部
document.addEventListener('DOMContentLoaded', () => {
  // 导航开关
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (navToggle) {
    navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
  }

  // 轮播
  const slider = document.getElementById('slider');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const dotsWrap = document.getElementById('slider-dots');
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  let idx = 0, timer = null;

  function go(i){
    slides[idx].classList.remove('active');
    idx = (i + slides.length) % slides.length;
    slides[idx].classList.add('active');
    updateDots();
  }
  function updateDots(){
    dotsWrap.innerHTML = '';
    slides.forEach((_,i)=>{
      const b = document.createElement('button');
      b.className = i===idx ? 'active' : '';
      b.addEventListener('click', ()=>{ go(i); restart(); });
      dotsWrap.appendChild(b);
    });
  }
  function nextSlide(){ go(idx+1); }
  function prevSlide(){ go(idx-1); }
  function start(){ timer = setInterval(nextSlide, 4000); }
  function stop(){ clearInterval(timer); }
  function restart(){ stop(); start(); }

  if (slides.length) {
    updateDots(); start();
    if (next) next.addEventListener('click', ()=>{ nextSlide(); restart(); });
    if (prev) prev.addEventListener('click', ()=>{ prevSlide(); restart(); });
    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
  }

  // 占位产品数据（纯前端）
  const data = [
    {id:1, name:'室外比赛篮球（7号）', cat:'篮球', price:30, hot:95, img:'assets/images/p-basketball.jpg', stock:12},
    {id:2, name:'碳素羽毛球拍套装', cat:'羽毛球', price:20, hot:88, img:'assets/images/p-badminton.jpg', stock:8},
    {id:3, name:'可调哑铃 20kg', cat:'健身', price:25, hot:70, img:'assets/images/p-dumbbell.jpg', stock:5},
    {id:4, name:'露营帐篷 2-3 人', cat:'露营', price:35, hot:82, img:'assets/images/p-tent.jpg', stock:9},
    {id:5, name:'跑步折叠跑步机（宿舍款）', cat:'跑步', price:45, hot:77, img:'assets/images/p-treadmill.jpg', stock:2},
    {id:6, name:'网球拍 + 球套装', cat:'网球', price:22, hot:65, img:'assets/images/p-tennis.jpg', stock:10},
    {id:7, name:'瑜伽垫（加厚防滑）', cat:'健身', price:10, hot:60, img:'assets/images/p-yoga.jpg', stock:20},
    {id:8, name:'室内乒乓球拍套装', cat:'乒乓', price:16, hot:55, img:'assets/images/p-pingpong.jpg', stock:7},
  ];

  const grid = document.getElementById('product-grid');
  const sortSel = document.getElementById('sort-select');
  const pills = document.querySelectorAll('.pill');
  const searchInput = document.getElementById('search-input');
  const searchBtn = document.getElementById('search-btn');

  let currentCat = '全部';
  let keyword = '';

  function render(){
    let list = [...data];
    if (currentCat !== '全部') list = list.filter(i=>i.cat===currentCat);
    if (keyword) list = list.filter(i=> i.name.toLowerCase().includes(keyword.toLowerCase()));
    const sortVal = sortSel ? sortSel.value : 'hot';
    if (sortVal === 'hot') list.sort((a,b)=>b.hot-a.hot);
    if (sortVal === 'price-asc') list.sort((a,b)=>a.price-b.price);
    if (sortVal === 'price-desc') list.sort((a,b)=>b.price-a.price);

    grid.innerHTML = list.map(i => `
      <article class="card">
        <div class="thumb" style="background-image:url('${i.img}')">
          <div class="badge">${i.cat}</div>
        </div>
        <div class="content">
          <h3>${i.name}</h3>
          <div class="meta">
            <span>¥${i.price}/天</span>
            <span>库存 ${i.stock}</span>
          </div>
          <div class="actions">
            <a class="btn btn-sm" href="product-detail.html">查看详情</a>
            <a class="btn btn-sm outline" href="checkout.html?id=${i.id}">下单</a>
          </div>
        </div>
      </article>
    `).join('');
  }

  if (grid){
    render();
    if (sortSel) sortSel.addEventListener('change', render);
    pills.forEach(p => p.addEventListener('click', () => {
      pills.forEach(x=>x.classList.remove('active'));
      p.classList.add('active');
      currentCat = p.textContent.trim();
      render();
    }));
    if (searchBtn) searchBtn.addEventListener('click', ()=>{
      keyword = searchInput.value.trim();
      render();
    });
    if (searchInput) searchInput.addEventListener('keydown',(e)=>{
      if(e.key==='Enter'){ keyword = searchInput.value.trim(); render(); }
    });
  }

  // 回到顶部
  const backTop = document.getElementById('backTop');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) backTop.classList.add('show');
    else backTop.classList.remove('show');
  });
  backTop && backTop.addEventListener('click', ()=> window.scrollTo({top:0, behavior:'smooth'}));
});


// ====== 登录/注册 表单逻辑（静态演示） ======
(function(){
  const emailOrStu = document.getElementById('login-email');
  const pass = document.getElementById('login-password');
  const loginForm = document.getElementById('login-form');
  if (loginForm){
    loginForm.addEventListener('submit', (e)=>{
      e.preventDefault();
      const emailVal = (emailOrStu?.value||'').trim();
      const passVal = (pass?.value||'').trim();
      const emailLike = /@/.test(emailVal) ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/ .test(emailVal) : true;
      if (!emailVal){ setHint(emailOrStu, '请输入邮箱或学号'); return; }
      if (!emailLike){ setHint(emailOrStu, '邮箱格式看起来不正确'); return; }
      if (!passVal || passVal.length<6){ setHint(pass, '密码至少 6 位'); return; }
      fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailOrStudent: emailVal,
          password: passVal
        })
      })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          alert('登录成功');
          window.localStorage.setItem('sports_user', JSON.stringify(data.user));
          location.href = 'index.html';
        } else {
          setHint(emailOrStu, data.message || '登录失败');
        }
      })
      .catch(err => {
        console.error(err);
        setHint(emailOrStu, '服务器错误，请稍后再试');
      });
    });
  }

  const regForm = document.getElementById('register-form');
  if (regForm){
    const regEmail = document.getElementById('reg-email');
    const regPwd = document.getElementById('reg-password');
    const regCfm = document.getElementById('reg-confirm');
    regForm.addEventListener('submit', (e)=>{
      e.preventDefault();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail.value.trim());
      if (!emailOk){ setHint(regEmail, '请输入有效邮箱'); return; }
      if (regPwd.value.length<6){ setHint(regPwd, '密码至少 6 位'); return; }
      if (regPwd.value !== regCfm.value){ setHint(regCfm, '两次密码不一致'); return; }
      fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: regEmail.value.trim(),
          studentId: document.getElementById('reg-student') ? document.getElementById('reg-student').value.trim() : '',
          password: regPwd.value
        })
      })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          alert('注册成功，请登录');
          location.href = 'login.html';
        } else {
          setHint(regEmail, data.message || '注册失败');
        }
      })
      .catch(err => {
        console.error(err);
        setHint(regEmail, '服务器错误，请稍后再试');
      });
    });
  }

  function setHint(input, msg){
    const hint = input?.parentElement?.querySelector('.hint');
    if (hint){ hint.textContent = msg; }
    input?.focus();
  }
})();
