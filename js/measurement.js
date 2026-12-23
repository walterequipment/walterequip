(() => {
  const key='walter-ad-measurement', id='AW-18651840827';
  let choice, confirmed;
  try {choice=sessionStorage.getItem(key)} catch {return}
  if(navigator.globalPrivacyControl) return;
  // Only measure a confirmation after a recent submission in this tab.
  const pending=key+'-pending';
  if(location.pathname.endsWith('/thank-you.html')){
    const via=new URLSearchParams(location.search).get('via');
    try {
      const last=JSON.parse(sessionStorage.getItem(pending));
      sessionStorage.removeItem(pending);
      if(!last || last.via!==via || Date.now()-last.time>1800000 || choice!=='allow') return;
      confirmed=last;
    } catch {return}
  }
  for(const form of document.querySelectorAll('form#applyForm, form#contactForm')){
    form.addEventListener('formdata',()=>{
      try {
        if(sessionStorage.getItem(key)==='allow'){
          const via=form.id==='applyForm'?'dealer':'contact';
          sessionStorage.setItem(pending,JSON.stringify({via,time:Date.now(),ref:crypto.randomUUID()}));
        }
      } catch { /* Never interrupt an inquiry. */ }
    });
  }
  function loadTag(){
    window.dataLayer=window.dataLayer||[];
    function gtag(){window.dataLayer.push(arguments)}
    window.gtag=gtag;
    gtag('consent','default',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'denied',analytics_storage:'denied'});
    gtag('js',new Date());
    gtag('config',id,{allow_ad_personalization_signals:false,allow_enhanced_conversions:false,send_page_view:!confirmed});
    if(confirmed){
      // Both lead forms share one action. Never send contact details.
      gtag('event','conversion',{
        send_to:id+'/f9uICI3A7NIdELuC8r1F',
        transaction_id:confirmed.ref,
        lead_source:confirmed.via
      });
    }
    const script=document.createElement('script');
    script.async=true;
    script.src='https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.append(script);
  }
  const privacy=location.pathname.endsWith('/privacy.html');
  if(privacy){
    const reset=document.createElement('button');
    reset.textContent='Change ad measurement choice';
    reset.onclick=()=>{sessionStorage.removeItem(key);location.reload()};
    document.querySelector('main').append(reset);
  }
  if(choice==='allow') return loadTag();
  if(choice || (!privacy && !/[?&](gclid|gbraid|wbraid|utm_source)=/i.test(location.search))) return;
  const box=document.createElement('aside');
  box.style.cssText='position:fixed;bottom:12px;left:3%;max-width:min(420px,94%);background:white;color:#18392d;padding:16px;box-sizing:border-box;box-shadow:0 2px 20px #0003;z-index:99999;font:16px/1.45 Arial';
  box.innerHTML='Allow Google Ads to use cookies and receive page URLs, browser data and click IDs for ad measurement? Your choice applies to this tab. <a style="color:inherit;text-decoration:underline" href="privacy.html">Privacy</a><br>';
  for(const value of ['decline','allow']){
    const button=document.createElement('button');
    button.textContent=value==='allow'?'Allow':'Decline';
    button.style.cssText='margin:10px 10px 0 0;padding:9px 18px;border:1px solid #174638;color:white;background:#174638;cursor:pointer';
    button.onclick=()=>{sessionStorage.setItem(key,value);box.remove();if(value==='allow')loadTag()};
    box.append(button);
  }
  document.body.append(box);
})();
