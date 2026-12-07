async function translateText(text, target = 'en') {
  const input = String(text || '').trim();
  if (!input) return '';
  if (!/[\u0600-\u06FF]/.test(input)) return input;

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=ar&tl=${encodeURIComponent(target)}&dt=t&q=${encodeURIComponent(input.slice(0, 4500))}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
    if (!res.ok) return input;
    const data = await res.json();
    if (!Array.isArray(data) || !Array.isArray(data[0])) return input;
    return data[0].map(chunk => (Array.isArray(chunk) ? chunk[0] : '')).join('');
  } catch {
    return input;
  }
}

async function translateList(arr) {
  if (!Array.isArray(arr) || !arr.length) return [];
  return Promise.all(arr.map(item => translateText(item)));
}

async function buildEnglishContent(payload) {
  const [title, description, meta_title, meta_description, tldr, body, cover_alt] = await Promise.all([
    translateText(payload.title),
    translateText(payload.description),
    translateText(payload.meta_title || payload.title),
    translateText(payload.meta_description || payload.description),
    translateText(payload.tldr),
    translateText(payload.body),
    translateText(payload.cover_alt)
  ]);

  let faqs = [];
  if (Array.isArray(payload.faqs) && payload.faqs.length) {
    faqs = await Promise.all(
      payload.faqs.map(async f => ({
        q: await translateText(f.q),
        a: await translateText(f.a)
      }))
    );
  }

  let course_data = {};
  if (payload.type === 'course' && payload.course_data && typeof payload.course_data === 'object') {
    const cd = payload.course_data;
    const [subtitle, cta_text, pain_points, who_for, who_not_for, outcomes, included, guarantee] = await Promise.all([
      translateText(cd.subtitle),
      translateText(cd.cta_text),
      translateList(cd.pain_points),
      translateList(cd.who_for),
      translateList(cd.who_not_for),
      translateList(cd.outcomes),
      translateList(cd.included),
      translateText(cd.guarantee)
    ]);

    const curriculum = Array.isArray(cd.curriculum)
      ? await Promise.all(cd.curriculum.map(async m => ({
          title: await translateText(m.title),
          lessons: Array.isArray(m.lessons)
            ? await Promise.all(m.lessons.map(async l => ({
                title: await translateText(l.title),
                free_preview: Boolean(l.free_preview)
              })))
            : []
        })))
      : [];

    const quick_stats = Array.isArray(cd.quick_stats)
      ? await Promise.all(cd.quick_stats.map(async s => ({
          value: await translateText(s.value),
          label: await translateText(s.label)
        })))
      : [];

    const testimonials = Array.isArray(cd.testimonials)
      ? await Promise.all(cd.testimonials.map(async t => ({
          name: await translateText(t.name),
          role: await translateText(t.role),
          quote: await translateText(t.quote),
          avatar: t.avatar || ''
        })))
      : [];

    course_data = {
      ...cd,
      subtitle,
      cta_text,
      pain_points,
      who_for,
      who_not_for,
      outcomes,
      curriculum,
      quick_stats,
      testimonials,
      included,
      guarantee
    };
  }

  return { title, description, meta_title, meta_description, tldr, body, cover_alt, faqs, course_data };
}

module.exports = { translateText, buildEnglishContent };
