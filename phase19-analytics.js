/* ======================================================================
   EZEE VISION CHAMPUA — PHASE 19
   Teacher Analytics Dashboard
   Uses only the signed-in teacher's records exposed by lesson-tools.js.
   No extra database collection, tracking or third-party chart dependency.
   ====================================================================== */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const dialog = $('#analyticsDialog');
  const content = $('#analyticsContent');
  const openButton = $('#teacherAnalytics');
  const refreshButton = $('#analyticsRefresh');
  const printButton = $('#analyticsPrint');
  const rangeControl = $('#analyticsRange');
  const classControl = $('#analyticsClassFilter');
  const subjectControl = $('#analyticsSubjectFilter');
  const periodControl = $('#analyticsPeriodFilter');
  const scopeLabel = $('#analyticsScope');

  if (!dialog || !content || !openButton) return;

  const toast = (message) => {
    const node = $('#toast');
    if (!node) return;
    node.textContent = message;
    node.classList.add('show');
    clearTimeout(window.__evAnalyticsToast);
    window.__evAnalyticsToast = setTimeout(() => node.classList.remove('show'), 3600);
  };

  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);

  function teacherApi() {
    return window.EVLessonTools || null;
  }

  function getRecords() {
    const records = teacherApi()?.getRecords?.();
    return Array.isArray(records) ? records : [];
  }

  function parseRecordDate(record) {
    const raw = String(record?.dateLabel || record?.date || '').trim();
    let date = null;
    let match = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (match) date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    if (!date) {
      match = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
      if (match) date = new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]));
    }
    if (!date || Number.isNaN(date.getTime())) {
      match = raw.match(/(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})/);
      if (match) date = new Date(`${match[2]} ${match[1]}, ${match[3]} 12:00:00`);
    }
    if (!date || Number.isNaN(date.getTime())) {
      const parsed = raw ? new Date(raw) : null;
      if (parsed && !Number.isNaN(parsed.getTime())) date = parsed;
    }
    if (!date || Number.isNaN(date.getTime())) {
      const clientDate = record?.createdAtClient ? new Date(record.createdAtClient) : null;
      if (clientDate && !Number.isNaN(clientDate.getTime())) date = clientDate;
    }
    if ((!date || Number.isNaN(date.getTime())) && record?.createdAt?.toDate) {
      const timestampDate = record.createdAt.toDate();
      if (!Number.isNaN(timestampDate.getTime())) date = timestampDate;
    }
    if (!date || Number.isNaN(date.getTime())) return null;
    date.setHours(0, 0, 0, 0);
    return date;
  }

  function classKey(record) {
    const match = String(record?.classNumber || '').match(/\d+/);
    return match ? match[0] : '';
  }

  function periodKey(record) {
    const value = String(record?.period || '').trim();
    if (!value) return 'Not recorded';
    const match = value.match(/period\s*(1|2)/i);
    if (match) return `Period ${match[1]}`;
    if (/^1$/.test(value)) return 'Period 1';
    if (/^2$/.test(value)) return 'Period 2';
    return value;
  }

  function monthKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  }

  function formatShortDate(date) {
    return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(date);
  }

  function startForRange(range, now = new Date()) {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (range === '7d') start.setDate(start.getDate() - 6);
    else if (range === '30d') start.setDate(start.getDate() - 29);
    else if (range === 'month') start.setDate(1);
    else return null;
    return start;
  }

  function fillDynamicOptions(records) {
    const selectedClass = classControl.value;
    const selectedSubject = subjectControl.value;
    const classes = [...new Set(records.map(classKey).filter(Boolean))].sort((a, b) => Number(a) - Number(b));
    const subjects = [...new Set(records.map((record) => String(record.subject || '').trim()).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b));

    classControl.innerHTML = '<option value="">All classes</option>' + classes.map((value) =>
      `<option value="${escapeHtml(value)}">Class ${escapeHtml(value)}</option>`).join('');
    subjectControl.innerHTML = '<option value="">All subjects</option>' + subjects.map((value) =>
      `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join('');
    if (classes.includes(selectedClass)) classControl.value = selectedClass;
    if (subjects.includes(selectedSubject)) subjectControl.value = selectedSubject;
  }

  function getFilteredRecords(source = getRecords()) {
    const range = rangeControl.value || '30d';
    const start = startForRange(range);
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    const classValue = classControl.value;
    const subjectValue = subjectControl.value;
    const periodValue = periodControl.value;

    return source.filter((record) => {
      const date = parseRecordDate(record);
      if (start && (!date || date < start || date > today)) return false;
      if (classValue && classKey(record) !== classValue) return false;
      if (subjectValue && String(record.subject || '').trim() !== subjectValue) return false;
      if (periodValue === '__unknown__' && periodKey(record) !== 'Not recorded') return false;
      if (periodValue && periodValue !== '__unknown__' && periodKey(record) !== periodValue) return false;
      return true;
    });
  }

  function getMetrics(records) {
    const dates = records.map(parseRecordDate).filter(Boolean);
    const teachingDays = new Set(dates.map((date) => date.getTime())).size;
    const classes = new Set(records.map(classKey).filter(Boolean));
    const subjects = new Set(records.map((record) => String(record.subject || '').trim()).filter(Boolean));
    return {
      lessons: records.length,
      days: teachingDays,
      classes: classes.size,
      subjects: subjects.size,
      average: teachingDays ? (records.length / teachingDays) : 0
    };
  }

  function countBy(records, keyFn) {
    const counts = new Map();
    records.forEach((record) => {
      const key = keyFn(record);
      if (!key) return;
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return [...counts.entries()].map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
  }

  function makeTrend(records, range) {
    const valid = records.map((record) => ({ record, date: parseRecordDate(record) })).filter((item) => item.date);
    const now = new Date();
    const buckets = [];
    if (range === '7d') {
      const start = startForRange('7d', now);
      for (let index = 0; index < 7; index += 1) {
        const date = new Date(start);
        date.setDate(start.getDate() + index);
        buckets.push({ key: date.getTime(), label: new Intl.DateTimeFormat('en-IN', { weekday: 'short' }).format(date), value: 0 });
      }
      valid.forEach(({ date }) => {
        const bucket = buckets.find((item) => item.key === date.getTime());
        if (bucket) bucket.value += 1;
      });
      return { title: 'Daily activity', note: 'Lesson entries recorded over the last 7 days', buckets };
    }
    if (range === '30d' || range === 'month') {
      const start = startForRange(range, now);
      const days = range === 'month' ? new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() : 30;
      const weekCount = Math.ceil(days / 7);
      for (let index = 0; index < weekCount; index += 1) {
        const first = index * 7 + 1;
        const last = Math.min(first + 6, days);
        buckets.push({ key: index, label: `W${index + 1}`, detail: `${first}–${last}`, value: 0 });
      }
      valid.forEach(({ date }) => {
        if (date < start) return;
        const diffDays = Math.floor((date.getTime() - start.getTime()) / 86400000);
        const bucketIndex = Math.floor(diffDays / 7);
        if (buckets[bucketIndex]) buckets[bucketIndex].value += 1;
      });
      return { title: 'Weekly activity', note: range === 'month' ? 'Teaching activity by week this month' : 'Teaching activity across the last 30 days', buckets };
    }
    let monthStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const hasRecentActivity = valid.some(({ date }) => date >= monthStart);
    let trendNote = 'Recent 6-month trend · All-time totals include older records';
    if (!hasRecentActivity && valid.length) {
      const latestDate = new Date(Math.max(...valid.map(({ date }) => date.getTime())));
      monthStart = new Date(latestDate.getFullYear(), latestDate.getMonth() - 5, 1);
      trendNote = `Last recorded activity was ${new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric' }).format(latestDate)} · Showing the 6-month period around that activity`;
    }
    for (let index = 0; index < 6; index += 1) {
      const date = new Date(monthStart.getFullYear(), monthStart.getMonth() + index, 1);
      buckets.push({ key: monthKey(date), label: new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date), value: 0 });
    }
    valid.forEach(({ date }) => {
      const key = monthKey(date);
      const bucket = buckets.find((item) => item.key === key);
      if (bucket) bucket.value += 1;
    });
    return { title: 'Monthly activity', note: trendNote, buckets };
  }

  function verticalChart(trend) {
    const max = Math.max(1, ...trend.buckets.map((item) => item.value));
    return `<article class="ev-an-panel ev-an-trend-panel">
      <div class="ev-an-panel-head"><div><span class="ev-an-kicker">ACTIVITY TREND</span><h3>${escapeHtml(trend.title)}</h3><p>${escapeHtml(trend.note)}</p></div><span class="ev-an-panel-mark">↗</span></div>
      <div class="ev-an-vertical-chart" role="img" aria-label="${escapeHtml(trend.title)}: ${trend.buckets.map((item) => `${item.label} ${item.value}`).join(', ')}">
        ${trend.buckets.map((item) => {
          const height = item.value ? Math.max(7, Math.round((item.value / max) * 100)) : 0;
          return `<div class="ev-an-vbar-item"><span class="ev-an-vbar-value">${item.value || ''}</span><div class="ev-an-vbar-track"><i style="height:${height}%"></i></div><span class="ev-an-vbar-label">${escapeHtml(item.label)}</span></div>`;
        }).join('')}
      </div>
    </article>`;
  }

  function horizontalChart(title, kicker, rows, emptyText = 'No records for this selection.') {
    const max = Math.max(1, ...rows.map((item) => item.value));
    const body = rows.length ? rows.map((item) => {
      const width = item.value ? Math.max(2, Math.round((item.value / max) * 100)) : 0;
      const share = rows.reduce((sum, row) => sum + row.value, 0);
      const percent = share ? Math.round((item.value / share) * 100) : 0;
      return `<div class="ev-an-hbar-row"><div class="ev-an-hbar-meta"><span>${escapeHtml(item.label)}</span><strong>${item.value}<small>${percent}%</small></strong></div><div class="ev-an-hbar-track"><i style="width:${width}%"></i></div></div>`;
    }).join('') : `<p class="ev-an-chart-empty">${escapeHtml(emptyText)}</p>`;
    return `<article class="ev-an-panel"><div class="ev-an-panel-head"><div><span class="ev-an-kicker">${escapeHtml(kicker)}</span><h3>${escapeHtml(title)}</h3></div></div><div class="ev-an-hbar-list">${body}</div></article>`;
  }

  function insights(records, classes, subjects) {
    const weekdays = countBy(records, (record) => {
      const date = parseRecordDate(record);
      return date ? new Intl.DateTimeFormat('en-IN', { weekday: 'long' }).format(date) : '';
    });
    const topClass = classes[0];
    const topSubject = subjects[0];
    const topDay = weekdays[0];
    const items = [
      { label: 'Most taught class', value: topClass ? (/^\d+$/.test(topClass.label) ? `Class ${topClass.label}` : topClass.label) : '—', detail: topClass ? `${topClass.value} lesson entries` : 'No class data yet' },
      { label: 'Top subject', value: topSubject?.label || '—', detail: topSubject ? `${topSubject.value} lesson entries` : 'No subject data yet' },
      { label: 'Most active weekday', value: topDay?.label || '—', detail: topDay ? `${topDay.value} lesson entries` : 'No date data yet' }
    ];
    return `<article class="ev-an-panel ev-an-insights-panel"><div class="ev-an-panel-head"><div><span class="ev-an-kicker">AT A GLANCE</span><h3>Teaching insights</h3><p>Patterns calculated from the records in this view</p></div><span class="ev-an-panel-mark">✦</span></div><div class="ev-an-insight-list">${items.map((item, index) => `<div class="ev-an-insight"><span class="ev-an-insight-number">0${index + 1}</span><div><small>${escapeHtml(item.label)}</small><strong>${escapeHtml(item.value)}</strong><span>${escapeHtml(item.detail)}</span></div></div>`).join('')}</div></article>`;
  }

  function render() {
    const source = getRecords();
    fillDynamicOptions(source);
    const filtered = getFilteredRecords(source);
    const metrics = getMetrics(filtered);
    const range = rangeControl.value || '30d';
    const classes = countBy(filtered, (record) => classKey(record) || 'Not recorded');
    const subjects = countBy(filtered, (record) => String(record.subject || '').trim() || 'Subject not recorded');
    const periods = countBy(filtered, periodKey);
    const rangeLabel = ({ '7d': 'Last 7 days', '30d': 'Last 30 days', month: 'This month', all: 'All time' })[range] || 'Selected range';

    if (scopeLabel) scopeLabel.textContent = `Showing ${filtered.length} of ${source.length} saved lessons · ${rangeLabel}`;
    const hasRecords = filtered.length > 0;
    if (!hasRecords) {
      content.innerHTML = `<div class="ev-an-empty"><span class="ev-an-empty-icon">▤</span><h3>No lesson data in this view</h3><p>Try a wider date range or clear the class, subject and period filters. Analytics only appears after lesson records are saved to your teacher account.</p></div>`;
      return;
    }

    const trend = makeTrend(filtered, range);
    const subjectRows = subjects.slice(0, 6);
    const classRows = [...classes].sort((a, b) => {
      const aNum = Number(a.label) || 99;
      const bNum = Number(b.label) || 99;
      return aNum - bNum;
    }).map((item) => ({ ...item, label: /^\d+$/.test(item.label) ? `Class ${item.label}` : item.label }));
    const average = metrics.average.toFixed(metrics.average >= 10 ? 0 : 1);

    content.innerHTML = `
      <section class="ev-an-kpis" aria-label="Teaching performance summary">
        <article class="ev-an-kpi"><span class="ev-an-kpi-icon ev-an-icon-lessons">▤</span><small>Lesson entries</small><strong>${metrics.lessons}</strong><span>Saved lesson plans</span></article>
        <article class="ev-an-kpi"><span class="ev-an-kpi-icon ev-an-icon-days">◷</span><small>Teaching days</small><strong>${metrics.days}</strong><span>Distinct dates with lessons</span></article>
        <article class="ev-an-kpi"><span class="ev-an-kpi-icon ev-an-icon-classes">⌂</span><small>Classes covered</small><strong>${metrics.classes}</strong><span>Different classes taught</span></article>
        <article class="ev-an-kpi"><span class="ev-an-kpi-icon ev-an-icon-average">↗</span><small>Average per day</small><strong>${average}</strong><span>Lessons per teaching day</span></article>
      </section>
      <section class="ev-an-chart-grid" aria-label="Teaching activity charts">
        ${verticalChart(trend)}
        ${horizontalChart('Class-wise coverage', 'CLASS DISTRIBUTION', classRows)}
        ${horizontalChart('Subject distribution', 'SUBJECT MIX', subjectRows)}
        ${horizontalChart('Period breakdown', 'PERIOD ANALYSIS', periods)}
        ${insights(filtered, classes, subjects)}
      </section>
      <p class="ev-an-data-note">Based on ${filtered.length} saved lesson ${filtered.length === 1 ? 'entry' : 'entries'} for the selected filters. Unrecorded dates are excluded from teaching-day and trend calculations.</p>`;
  }

  function showDialog() {
    const user = teacherApi()?.getTeacher?.();
    if (!user) {
      toast('Please sign in as a teacher before opening analytics.');
      $('#teacherSignIn')?.click();
      return;
    }
    if (!dialog.open) dialog.showModal();
    render();
  }

  function csvEscape(value) {
    return `"${String(value ?? '').replace(/"/g, '""')}"`;
  }

  function buildPrintHtml(records) {
    const metrics = getMetrics(records);
    const classes = countBy(records, (record) => classKey(record) ? `Class ${classKey(record)}` : 'Not recorded');
    const subjects = countBy(records, (record) => String(record.subject || '').trim() || 'Not recorded');
    const periods = countBy(records, periodKey);
    const trend = makeTrend(records, 'all');
    const teacher = teacherApi()?.getTeacher?.();
    const generated = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date());
    const rangeLabel = ({ '7d': 'Last 7 days', '30d': 'Last 30 days', month: 'This month', all: 'All time' })[rangeControl.value || '30d'] || 'Selected range';
    const activeFilters = [
      rangeLabel,
      classControl.value ? `Class ${classControl.value}` : '',
      subjectControl.value || '',
      periodControl.value === '__unknown__' ? 'Period not recorded' : (periodControl.value || '')
    ].filter(Boolean).join(' · ');
    const sections = [
      ['Class-wise coverage', classes],
      ['Subject distribution', subjects],
      ['Period breakdown', periods],
      ['Recent six-month trend', trend.buckets.map((item) => ({ label: item.label, value: item.value }))]
    ];
    const tables = sections.map(([title, rows]) => `<section><h2>${escapeHtml(title)}</h2><table><thead><tr><th>Category</th><th>Lesson entries</th></tr></thead><tbody>${rows.length ? rows.map((item) => `<tr><td>${escapeHtml(item.label)}</td><td>${item.value}</td></tr>`).join('') : '<tr><td colspan="2">No data</td></tr>'}</tbody></table></section>`).join('');
    const logoUrl = new URL('./assets/ev-logo.png', window.location.href).href;
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>EZEE VISION CHAMPUA – Teaching Analytics</title><style>
      @page{size:A4 portrait;margin:14mm}*{box-sizing:border-box}body{margin:0;color:#20362b;font:10pt Arial,Helvetica,sans-serif;line-height:1.45}.head{text-align:center;padding:12px 14px;border:1.5px solid #245b43;border-radius:10px;background:#f3f7ef}.logo{width:48px;height:48px;object-fit:contain}.brand{font-size:15pt;font-weight:800;letter-spacing:1.2px;color:#174833}.sub{font-size:7pt;letter-spacing:1.5px;color:#718075;margin-top:3px}.title{font-size:19pt;font-weight:800;margin:12px 0 3px}.meta{font-size:8pt;color:#65736a}.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:14px;text-align:left}.stat{border:1px solid #dce5d9;border-radius:7px;padding:8px;background:#fff}.stat small{display:block;text-transform:uppercase;font-size:6.5pt;color:#718075;letter-spacing:.5px}.stat strong{display:block;font-size:16pt;color:#245b43;margin-top:2px}section{margin:16px 0}h2{font-size:12pt;color:#174833;border-bottom:1px solid #dce5d9;padding-bottom:5px}table{width:100%;border-collapse:collapse;font-size:9pt}th,td{text-align:left;padding:7px 9px;border:1px solid #dce5d9}th{background:#eff4ed;color:#245b43}td:last-child,th:last-child{text-align:right;width:28%}.foot{text-align:center;margin-top:24px;padding-top:8px;border-top:1px solid #dce5d9;font-size:7pt;color:#819087}@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style></head><body>
      <header class="head"><img class="logo" src="${escapeHtml(logoUrl)}" alt="EZEE VISION"><div class="brand">EZEE VISION CHAMPUA</div><div class="sub">TEACHER WORKSPACE · PRIVATE ACADEMIC RECORDS</div><div class="title">TEACHING ANALYTICS REPORT</div><div class="meta">Teacher: ${escapeHtml(teacher?.email || 'Signed-in teacher')} · Generated: ${escapeHtml(generated)}<br>View: ${escapeHtml(activeFilters)}</div>
      <div class="stats"><div class="stat"><small>Lesson entries</small><strong>${metrics.lessons}</strong></div><div class="stat"><small>Teaching days</small><strong>${metrics.days}</strong></div><div class="stat"><small>Classes covered</small><strong>${metrics.classes}</strong></div><div class="stat"><small>Average per day</small><strong>${metrics.average.toFixed(1)}</strong></div></div></header>
      ${tables}<footer class="foot">EZEE VISION CHAMPUA · Teaching Analytics · Private to the signed-in teacher</footer></body></html>`;
  }

  function printReport() {
    const records = getFilteredRecords();
    if (!records.length) { toast('There are no records to include in this report.'); return; }
    const html = buildPrintHtml(records);
    if (window.AndroidBridge?.printHtml) {
      window.AndroidBridge.printHtml('EZEE VISION CHAMPUA – Teaching Analytics', html);
      toast('Opening the A4 analytics report.');
      return;
    }
    const printWindow = window.open('', '_blank');
    if (!printWindow) { toast('Allow pop-ups to open the print report.'); return; }
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.onload = () => printWindow.print();
  }

  openButton.addEventListener('click', showDialog);
  [rangeControl, classControl, subjectControl, periodControl].forEach((control) => control?.addEventListener('change', render));
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  refreshButton?.addEventListener('click', async () => {
    const api = teacherApi();
    if (!api?.loadAllRecords) { toast('Analytics data service is not ready. Reload the portal.'); return; }
    refreshButton.disabled = true;
    refreshButton.setAttribute('aria-busy', 'true');
    refreshButton.textContent = 'Refreshing…';
    try {
      await api.loadAllRecords(true);
      render();
    } finally {
      refreshButton.disabled = false;
      refreshButton.removeAttribute('aria-busy');
      refreshButton.textContent = '↻ Refresh';
    }
  });
  printButton?.addEventListener('click', printReport);
  window.addEventListener('ezee:records-updated', () => {
    if (dialog.open) render();
  });

  window.EVAnalytics = { render, getFilteredRecords };
})();
