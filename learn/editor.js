const form = document.querySelector('#publish');
const preview = document.querySelector('#preview');
const status = document.querySelector('#status');
const result = document.querySelector('#result');
const button = form.querySelector('[type=submit]');
document.querySelector('#show').addEventListener('click', () => {
  preview.textContent = form.elements.body.value;
  preview.hidden = false;
});
form.addEventListener('submit', async event => {
  event.preventDefault();
  const {password,...content} = Object.fromEntries(new FormData(form));
  button.disabled = true;
  result.hidden = true;
  status.textContent = 'عم نحفظ المادة…';
  try {
    const response = await fetch('/api/publish-content',{method:'POST',headers:{
      'Content-Type':'application/json', Authorization:'Bearer '+password
    },body:JSON.stringify(content)});
    const data = await response.json();
    if (!response.ok) throw Error(data.error || 'تعذّر الحفظ.');
    status.textContent = 'انحفظ المحتوى. رح يظهر بعد ما يخلص النشر على Vercel.';
    result.href = data.path;
    result.hidden = false;
    form.elements.password.value = '';
  } catch (error) {
    status.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});
