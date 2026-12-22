// Inline artwork keeps the docs self-contained. The sky blends into the text
// background on the left so the same landscape can crop at smaller widths.
export const landscape = `<svg class="landscape" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="sky" x2="0" y2="1">
    <stop stop-color="#c1d4ff"/><stop offset=".38" stop-color="#e1e6ff"/>
    <stop offset=".63" stop-color="#ffebd6"/>
  </linearGradient>
  <linearGradient id="haze">
    <stop stop-color="white" stop-opacity="0"/><stop offset=".15" stop-color="white" stop-opacity=".12"/>
    <stop offset=".44" stop-color="white"/>
  </linearGradient>
  <mask id="fade"><rect width="100%" height="100%" fill="url(#haze)"/></mask>
  <linearGradient id="snow" x2="0" y2="1">
    <stop stop-color="#fff"/><stop offset=".66" stop-color="#f1f5ff"/><stop offset="1" stop-color="#b3c9ff"/>
  </linearGradient>
  <linearGradient id="rock" x2=".1" y2="1">
    <stop stop-color="#5269c6"/><stop offset=".65" stop-color="#819fea"/><stop offset="1" stop-color="#b8cfff"/>
  </linearGradient>
  <linearGradient id="trees" x2=".8" y2=".2">
    <stop stop-color="#4761bc"/><stop offset="1" stop-color="#182c6d"/>
  </linearGradient>
  <linearGradient id="sun" x2="0" y2="1">
    <stop stop-color="#ffab68"/><stop offset="1" stop-color="#ffce91"/>
  </linearGradient>
  <path id="pine" d="M0 0l-1-9-4 1 3-4-5 1 5-6-4 1 4-5-3 1 4-7-2 1 3-10 2 9-1-1 3 6-2-1 4 6-4-1 5 7-4-1 4 5-6-2z"/>
  <g id="grove">
    <use href="#pine" transform="translate(0 2) scale(.58 .5)"/>
    <use href="#pine" transform="translate(5 3) scale(.72 .8)"/>
    <use href="#pine" transform="translate(11) scale(.53 .42)"/>
    <use href="#pine" transform="translate(16 3) scale(.9 1.1)"/>
    <use href="#pine" transform="translate(22 3) scale(.7 .72)"/>
    <use href="#pine" transform="translate(28 1) scale(.56 .54)"/>
    <use href="#pine" transform="translate(33 2) scale(.69 .96)"/>
    <use href="#pine" transform="translate(38 1) scale(.5 .64)"/>
  </g>
  <path id="bird" d="M0 0q6-1 9 3 2-6 10-7-7 3-9 10Q6 2 0 0"/>
  <g id="roof">
    <path d="M-28-4c3 5 19-3 25-10h6c6 7 22 15 25 10l-2 5-6 2h-40l-6-2z"/>
    <path d="M-22 3l6 12m38-12-6 12M-16 3v13M16 3v13" fill="none" stroke="currentColor" stroke-width="1.6"/>
    <path d="M-12 3h24v13h-24z"/>
    <path d="M-26 1q26 3 52 0M-19-3L-6-9M-9-3l6-6" fill="none" stroke="#7584cd" stroke-width=".8"/>
    <path d="M-10 5h1v7h-1zM-6 5h2v7h-2zM6 5h1v7h-1z" fill="#e69053"/>
  </g>
</defs>
<g mask="url(#fade)">
  <rect width="100%" height="100%" fill="url(#sky)"/>
  <circle cx="72.4%" cy="27%" r="6.55%" fill="url(#sun)"/>
  <svg width="100%" height="100%" viewBox="0 0 620 240" preserveAspectRatio="none">
  <path class="stars" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="2" d="M155 32h0m-40 28h0m61-2h0m17-36h0m36 8h0m27-12h0m-4 43h0m33-28h0m71-17h0m26 18h0m16-12h0m-2 33h0m39-41h0m43 29h0m16-21h0m18 17h0m31-22h0m-8 57h0m27-21h0m30-35h0m4 20h0"/>
  <g class="clouds" fill="#fff" opacity=".76">
    <path d="M475 31h109q-12-2-18-3c-5-6-10-6-17-5-8-14-28-13-34 0q-12-2-19 5zM534 37h73l-34-2zM370 80h101l-28-3q-8-7-19-5-10-6-19 1l-6 2h-12z"/>
    <path d="M49 63h187l-28-3q-6-7-17-4c-5-9-17-12-26-9-10-20-38-20-50-3q-14-4-22 9-12-2-18 6zM173 70h92l-48-3zM550 74h96V52q-25-4-32 8-16-4-27 8z"/>
  </g>
  <g class="birds" fill="#37457d">
    <use href="#bird" transform="translate(234 41) scale(.74) rotate(7)"/>
    <use href="#bird" transform="translate(258 29) scale(.47) rotate(-6)"/>
    <use href="#bird" transform="translate(261 52) scale(.38) rotate(9)"/>
    <use href="#bird" transform="translate(210 33) scale(.39)"/>
  </g>

  <!-- Distant peaks -->
  <path fill="#c0cff6" d="M16 136l32-40 23 13 35-29 35 31 35-12 33 26 54-43 44 40 62-28 58 21 21-18 7 3 26-18 11 11 9 3 15 11 27-6 18-20 6 5 27-30 14 12 14-2 28 29v95H16z"/>
  <path fill="#fff9f2" d="M398 132l50-35 7 3 26-18-7 12-6 2-5 10-11-2-22 17 14-17zM521 122l40-41 6 5 27-30-9 18 4-1-17 24 5-13-10 13-6-9-7 14-6-3z"/>
  <path fill="#93abeb" d="M440 152l42-32 12-5 26-21 25 9 29-9 4-8 23-6 19-10v114H440z"/>
  <!-- Sunlit granite and the shaded eastern faces -->
  <path fill="url(#snow)" d="M12 178l66-50 14-1 30-22 9 2 23-18 18 12 21-17 6 1 22-19 7 8 10 4 14 17 15-9 7-12 11-5 19-19 7-3 17-24 8 6 7 11 8 4 14 19 8 3 12 13 11 1 13 14 7-2 14 17 27 10 19 18 28 17 27 37H12z"/>
  <path fill="url(#rock)" d="M328 23l8 6 7 11 8 4 14 19 8 3 12 13 11 1 13 14 7-2 14 17 27 10 19 18 28 17 27 37H280l43-49-17 2 32-40-9 1 12-25-13 9 8-24-7 2 4-10-7-11 5-3z"/>
  <path fill="#95b0f3" d="M328 23l-8 22-7 8-2 10-6 1-4 16-15 14 4-8-23 21 14-20 13-12 2-8 11-10 3-8zM295 62l-32 39 8-6-10 17-25 15 6-11-18 10 31-29 12-11 7-12 11-5zM150 144l38-40 14-6 19-32-10 26 2 5-12 13-4 11-15 4-15 17z"/>
  <path fill="#758fdb" d="M221 66l7 8 10 4 14 17-12 14 2-9-9 7 4-16-9 8 2-11-5-8zM193 84l-14 24-12 4-16 16 11-20-8-19 18 12zM242 158l36-33 11-4 21-25-3 10 11-8-14 22 15-5-15 18-19 8-7 16zM325 47l-4 14 4 3-5 16-6 4-7 11 4-16 7-11-2-4z"/>
  <path fill="#536fc9" d="M336 32l7 13-1 3 8 12 6 4 18 24-12-9 4 12-12-14-7-5 4 13-10-16 2-10-7-8 4-3zM372 74l14 13 8 1 12 13-10-4 4 10-11-9-6 2-13-14 10 6zM347 84l6 18-1 10 6-4 11 22-13-10-13 6-5-4-19 17 13-25 9-11z"/>
  <path fill="#bfd1ff" d="M328 23l5 21 6 8-3 1 6 12-8-10 1-7-6-4zM342 40l8 5 16 22-8-6-4-8-8-4zM365 63l8 3 12 13 11 1 13 14-12-9-4 1-7-4 4 6-12-8-1-6zM352 81l14 17 3 10 16 13-15-6 4 10-13-16-1-11zM403 92l11 6 5-2 9 12-5-2 6 9-16-13-3 3z"/>
  <path fill="#fff" d="M311 47l-1 10-8 12 1-7-12 11 5-7-16 10 17-15 6-9zM272 85l-7 12-14 6 10-7zM219 73l-16 24-13 6 10-12 4-1zM320 67l-11 25-15 15 8-12-10 5 12-13 4-9zM335 76l-6 15 1 4-12 14 4-11-8 3 9-10z"/>
  <path fill="#91adec" d="M0 164l51-22 53-5 51-20 26-6 43 23 32-7 45 28 32-2 45-19 35-16 20 1 28-12 19 9 19-1 64 24 57-14v115H0z"/>
  <!-- Valleys recede toward the left -->
  <path fill="#718fdd" d="M0 193l85-24 22-2 22-13 14 1 33-17 26-5 10-6 16 8 21 3 17 10 14 1 9 4 19 2 42 17 38 3 49 30H0z"/>
  <path fill="#637fd2" d="M172 211l68-22 14 3 12-7 8 1 31-14 27-10 14-3 12-6 22-8 12 1 28-10 22 3 14-7 26-4 8-6 32 5 33-8 65 14v107H172z"/>
  <path fill="#4a68c2" d="M0 216l101-21 57-24 24-2 16-6 14 3 11-1 15 6 8-1 19 7 38 4 33 17 69 19v23H0z"/>
  <path fill="#3855ac" d="M132 240l36-11 31 2 37-10 26-1 26-11 21-4 26-11 13-1 11-7 21-2 21-12 19-5 27-13 13 1 27-11 36 7 97 21v68z"/>
  <g fill="#3855ac">
    <use href="#grove" transform="translate(354 190) scale(.4)"/><use href="#grove" transform="translate(369 189) scale(.36)"/>
    <use href="#grove" transform="translate(383 181) scale(.5)"/><use href="#grove" transform="translate(403 175) scale(.4)"/>
    <use href="#grove" transform="translate(419 168) scale(.4)"/><use href="#grove" transform="translate(434 164) scale(.5)"/>
    <use href="#grove" transform="translate(452 157) scale(.4)"/><use href="#grove" transform="translate(468 155) scale(.6)"/>
    <use href="#grove" transform="translate(491 153) scale(.5)"/>
  </g>
  <!-- Pagoda -->
  <g transform="translate(534 98)" fill="#192961" color="#192961">
    <path d="M-4-2l2-8 1-9h2l1 9 2 8zM0-27l1 11h-2z"/>
    <circle cy="-17" r="1.8"/><path fill="#ee9d52" d="M-2-12h4v2h-4zM-3-7h6v2h-6z"/>
    <use href="#roof" transform="translate(0 7) scale(.71)"/>
    <use href="#roof" transform="translate(0 25) scale(.99)"/>
    <use href="#roof" transform="translate(0 49) scale(1.33)"/>
    <path d="M-31 66h62v5h5v5h5v10h-83V76h6v-5h5z"/>
    <path stroke="#6b7bc1" d="M-31 67h40m-45 5h34m-40 5h29"/>
  </g>
  <path fill="url(#trees)" d="M233 240l63-11 20-6 17-2 31-12 32-4 21-9 24-3 19-9 16-1 17-10 21 2 12-5 25 1 21-11 48-4v84z"/>
  <g fill="#223a84">
    <use href="#grove" transform="translate(379 209) scale(.6)"/><use href="#grove" transform="translate(402 204) scale(.62)"/>
    <use href="#grove" transform="translate(426 197) scale(.69)"/><use href="#grove" transform="translate(453 192) scale(.7)"/>
    <use href="#grove" transform="translate(472 183) scale(.74)"/>
    <use href="#pine" transform="translate(483 184) scale(1.2 1.6)"/>
  </g>
  <g fill="#16275f">
    <use href="#grove" transform="translate(558 186) scale(1.1 1.45)"/>
    <use href="#pine" transform="translate(600 186) scale(1.9 2.9)"/>
    <use href="#pine" transform="translate(614 182) scale(2.5 3.7)"/>
    <path d="M380 240l51-11 29-12 20-4 6-5 38-6 46-24 50-8v70z"/>
    <use href="#grove" transform="translate(460 223) scale(.9 1.12)"/>
    <use href="#grove" transform="translate(495 216) scale(.82 .92)"/>
    <use href="#grove" transform="translate(522 207) scale(.88 .92)"/>
    <use href="#grove" transform="translate(550 201) scale(1.3 1.44)"/>
  </g>
  </svg>
</g></svg>`;
