(() => {
  const form = document.querySelector('#contactForm');
  if (!form) return;
  const type = document.querySelector('#contactType');
  const issueField = document.querySelector('#issueField');
  const product = document.querySelector('#contactProduct');
  const feedback = document.querySelector('#formFeedback');
  const submit = document.querySelector('#contactSubmit');
  const name = document.querySelector('#contactName');
  const message = document.querySelector('#contactMessage');
  const placeholders = {
    th: {namePlaceholder:'ชื่อของคุณ',phonePlaceholder:'เบอร์ที่ติดต่อกลับได้',companyPlaceholder:'ชื่อบริษัทหรือร้านค้าของคุณ',productPlaceholder:'ชื่อสูตรและเลขล็อตบนบรรจุภัณฑ์ ถ้ามี',messagePlaceholder:'รายละเอียดที่ต้องการสอบถาม อย่างน้อย 10 ตัวอักษร'},
    en: {namePlaceholder:'Your full name',phonePlaceholder:'A number we can reach you on',companyPlaceholder:'Your company or shop name',productPlaceholder:'Recipe name and packaging lot number, if available',messagePlaceholder:'Tell us how we can help (at least 10 characters)'}
  };
  function language(){return document.documentElement.lang === 'en' ? 'en' : 'th';}
  function localise(){
    const strings = placeholders[language()];
    form.querySelectorAll('[data-placeholder]').forEach(field => field.placeholder = strings[field.dataset.placeholder]);
    name.setCustomValidity('');message.setCustomValidity('');
  }
  function updateType(){
    const show = type.value === 'issue';
    issueField.hidden = !show;
    product.disabled = !show;
  }
  type.addEventListener('change',updateType);
  form.addEventListener('input',event=>{
    if (typeof event.target.setCustomValidity === 'function') event.target.setCustomValidity('');
    feedback.hidden = true;
  });
  form.addEventListener('submit',event=>{
    event.preventDefault();
    feedback.hidden = true;
    const en = language() === 'en';
    name.setCustomValidity(name.value.trim().length >= 2 ? '' : en ? 'Please enter a name with at least 2 characters.' : 'กรุณากรอกชื่ออย่างน้อย 2 ตัวอักษร');
    message.setCustomValidity(message.value.trim().length >= 10 ? '' : en ? 'Please enter a message with at least 10 characters.' : 'กรุณากรอกข้อความอย่างน้อย 10 ตัวอักษร');
    if (!form.reportValidity()) return;
    // Local demo confirmation only: no request, email, analytics or persistence.
    feedback.hidden = false;
    feedback.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',block:'nearest'});
  });
  document.addEventListener('maneko:languagechange',localise);
  updateType();localise();submit.disabled = false;
})();
