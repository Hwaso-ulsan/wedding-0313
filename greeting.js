(() => {
  const header = document.querySelector('.hero .intro');
  if (!header) return;
  const stage = document.createElement('span');
  stage.className = 'greeting';
  stage.setAttribute('aria-hidden','true');
  const src = 'kitty%20daniel.jpg';

  // Coordinates in the supplied 749 × 564 illustration. Keep feet and skirt
  // planted while the upper body bends at the waist and the chin tucks in.
  function character(id, x, cx, eyeY, waist, outline) {
    const left = id === 'groom' ? 55 : 363;
    const picture = '<image href="' + src + '" width="749" height="564"/>';
    return `<span class="wing ${id}">
      <svg viewBox="${x} 47 500 500">
        <defs>
          <clipPath id="${id}-legs"><rect x="${left}" y="${waist-1}" width="305" height="118"/></clipPath>
          <clipPath id="${id}-coat"><rect x="${left}" y="303" width="${id === "groom" ? 305 : 333}" height="${waist-302}"/></clipPath>
          <clipPath id="${id}-head"><path d="${outline}"/></clipPath>
        </defs>
        <g clip-path="url(#${id}-legs)">${picture}</g>
        <g class="torso" style="transform-origin:${cx}px ${waist}px">
          <g clip-path="url(#${id}-coat)">${picture}</g>
        </g>
        <g class="bow-head" style="transform-origin:${cx}px 325px">
          <g clip-path="url(#${id}-head)">${picture}</g>
          <g transform="translate(${cx} ${eyeY})">
            <g class="closed-eyes">
              <rect x="-82" y="-17" width="164" height="54" rx="13" fill="white"/>
              <path d="M-70 8q11 12 22 0M48 8q11 12 22 0" stroke="#261d1a" stroke-width="7" fill="none" stroke-linecap="round"/>
              <ellipse cy="29" rx="11" ry="7" fill="#ffdc42" stroke="#261d1a" stroke-width="5"/>
            </g>
          </g>
        </g>
      </svg></span>`;
  }
  stage.innerHTML =
    character('groom',-92,213,250,432,
      'M55 90H359V307H291Q262 330 216 327Q152 328 123 304H55Z') +
    character('bride',312,512,267,432,
      'M363 65H692V331L641 353L616 351L598 359L588 328L579 321Q512 354 442 322H363Z');
  header.append(stage);
  const start = () => stage.classList.add('playing');
  if (document.querySelector('#invitation-cover')) {
    document.addEventListener('invitation:opened',start,{once:true});
  } else start();
})();
