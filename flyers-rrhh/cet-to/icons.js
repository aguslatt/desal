const I={
pin:'<svg viewBox="0 0 32 32"><path d="M16 29s9-9.2 9-16a9 9 0 0 0-18 0c0 6.800 9 16 9 16z"/><circle class="f" cx="16" cy="13" r="3.6"/></svg>',
clock:'<svg viewBox="0 0 32 32"><circle class="f" cx="16" cy="16" r="12"/><path d="M16 9v7l5 3"/></svg>',
cap:'<svg viewBox="0 0 32 32"><path class="f" d="M2 12l14-6 14 6-14 6z"/><path d="M8 15.500v6c2 2.300 5 3.500 8 3.500s6-1.200 8-3.500v-6M30 12v8"/></svg>',
group:'<svg viewBox="0 0 32 32"><circle class="f" cx="10" cy="10" r="4"/><circle class="f" cx="22" cy="10" r="4"/><path d="M3 26c0-4.500 3-7 7-7s7 2.500 7 7M17.500 20.200c1.200-.8 2.700-1.200 4.500-1.200 4 0 7 2.500 7 7"/></svg>',
person:'<svg viewBox="0 0 32 32"><circle class="f" cx="16" cy="9.500" r="5"/><path d="M6 28c0-6 4-9.500 10-9.500S26 22 26 28"/></svg>'};
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=I[e.dataset.i]);
