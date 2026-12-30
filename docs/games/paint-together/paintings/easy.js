/**
 * Paintings as data. Space: 1200 x 900.
 *
 * { id, title, style, level, paper, colors, defs?, steps: [[task, task], …] }
 * A task is [what to draw, the finished example as SVG shapes]. The guide of a task is the outline of its shapes;
 * shapes with class="x" are small details that the guide leaves out.
 * In every step the first task is mostly a large area and the second mostly details. The rules swap them between
 * the players in every step.
 */
export default [
  { id: "snail-post", title: "Snail Post", style: "Cute cartoon", level: "easy", paper: "#fff6df",
    colors: ["#8fd0e8", "#8ecf6d", "#f7a65a", "#d9743a", "#fbe0ae", "#e8505b", "#ffffff", "#5a3a3a"],
    steps: [
      [["Draw a big round hill", '<path d="M-20 920V690Q300 560 640 640T1220 610V920Z" fill="#8ecf6d"/><path class="x" d="M-20 920V780Q360 690 700 760T1220 730V920Z" fill="#79bd5b"/>'],
        ["Draw a sun and two fluffy clouds", '<circle cx="1010" cy="170" r="82" fill="#ffd257"/><path d="M130 220q-10-60 55-62 25-62 95-38 60-10 66 50 44 4 38 50z" fill="#ffffff"/><path d="M600 160q-6-44 40-46 20-44 68-26 46-6 48 36 34 4 28 36z" fill="#ffffff"/>']],
      [["Draw the big snail shell", '<circle cx="560" cy="470" r="205" fill="#f7a65a" stroke="#5a3a3a" stroke-width="12"/><path d="M560 470q0-44 44-44 70 0 70 74 0 104-116 104-140 0-140-140 0-150 148-150" fill="none" stroke="#d9743a" stroke-width="26" stroke-linecap="round"/>'],
        ["Draw the snail's long body and head", '<path d="M280 690Q330 620 480 640H740Q800 620 800 520 800 390 890 390 980 392 976 490 968 700 800 712H330Q250 716 280 690Z" fill="#fbe0ae" stroke="#5a3a3a" stroke-width="12" stroke-linejoin="round"/><path d="M856 400L826 290M926 398L964 292" stroke="#5a3a3a" stroke-width="13" stroke-linecap="round" fill="none"/>']],
      [["Give the snail a face, and draw grass", '<circle cx="824" cy="280" r="24" fill="#ffffff" stroke="#5a3a3a" stroke-width="9"/><circle cx="966" cy="282" r="24" fill="#ffffff" stroke="#5a3a3a" stroke-width="9"/><circle class="x" cx="830" cy="280" r="9" fill="#5a3a3a"/><circle class="x" cx="972" cy="282" r="9" fill="#5a3a3a"/><path d="M866 510q26 30 58 0" stroke="#5a3a3a" stroke-width="10" fill="none" stroke-linecap="round"/><circle class="x" cx="846" cy="488" r="15" fill="#f5a3a0"/><circle class="x" cx="942" cy="488" r="15" fill="#f5a3a0"/><path d="M90 800l16-58 18 58 22-46 14 46M1010 800l14-54 20 54 20-44 14 44M620 820l12-44 18 44 18-38 12 38" stroke="#4d9440" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'],
        ["Draw a mail bag and flying letters", '<path d="M470 590h150v96q-75 34-150 0z" fill="#e8505b" stroke="#5a3a3a" stroke-width="10" stroke-linejoin="round"/><path d="M470 590q75 66 150 0" fill="none" stroke="#5a3a3a" stroke-width="9"/><path d="M500 590L430 340M590 590L680 320" stroke="#e8505b" stroke-width="15" fill="none"/><g stroke="#5a3a3a" stroke-width="8" stroke-linejoin="round"><path d="M120 420l118-26 18 80-118 26z" fill="#ffffff"/><path class="x" d="M120 420l74 38 44-64" fill="none"/><path d="M190 560l92 12-10 64-92-12z" fill="#ffffff"/><path class="x" d="M190 560l38 42 54-30" fill="none"/></g><circle class="x" cx="545" cy="644" r="13" fill="#ffd257"/>']]
    ] },

  { id: "kite-and-dog", title: "The Dog Holds the Kite", style: "Minimal lines", level: "easy", paper: "#fbfaf6",
    colors: ["#22303c", "#e4572e", "#f2b134", "#8a99a6", "#ffffff"],
    steps: [
      [["Draw one long line for the hills", '<path d="M-10 720Q190 560 400 690T800 660Q980 560 1210 700" fill="none" stroke="#22303c" stroke-width="9" stroke-linecap="round"/><path d="M60 800Q460 740 700 800T1160 790" fill="none" stroke="#8a99a6" stroke-width="6" stroke-linecap="round"/>'],
        ["Draw the kite", '<path d="M880 110L1010 215 912 380 800 238Z" fill="#e4572e"/><path d="M880 110L912 380M800 238L1010 215" fill="none" stroke="#fbfaf6" stroke-width="7"/>']],
      [["Draw the wind with three curly lines", '<path d="M120 210h330q70 0 66-56-6-48-56-42-40 8-30 48M80 300h520q66 4 62 60-6 44-52 40-36-8-26-42M200 390h190" fill="none" stroke="#8a99a6" stroke-width="8" stroke-linecap="round"/>'],
        ["Draw the sitting dog with one line", '<path d="M352 668Q300 560 352 500 380 470 372 420 362 372 410 356L402 306 444 338Q500 330 520 372L574 388Q580 424 528 430 492 440 494 480 520 560 500 664M352 668Q420 690 500 664M352 660Q290 670 276 610" fill="none" stroke="#22303c" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>']],
      [["Draw the string from the kite to the dog", '<path d="M912 380Q860 560 720 500T560 416" fill="none" stroke="#22303c" stroke-width="5" stroke-linecap="round"/><path d="M900 420l-34 18 10-36zM868 480l-38 8 20-32zM806 512l-34-20 38-10z" fill="#f2b134"/>'],
        ["Draw the sun, birds and the dog's face", '<circle cx="650" cy="180" r="58" fill="#f2b134"/><path d="M1040 470q22-26 40 0 22-26 42 0M1090 560q16-20 30 0 16-20 32 0" fill="none" stroke="#22303c" stroke-width="7" stroke-linecap="round"/><circle cx="466" cy="378" r="8" fill="#22303c"/><circle cx="572" cy="396" r="12" fill="#22303c"/><path d="M382 470Q440 502 494 470" fill="none" stroke="#e4572e" stroke-width="13" stroke-linecap="round"/>']]
    ] },

  { id: "triangle-fox", title: "Fox of Triangles", style: "Geometric shapes", level: "easy", paper: "#f3ead9",
    colors: ["#17324d", "#2b6777", "#e2662b", "#b8431b", "#f4efe6", "#f0b13c", "#14202b"],
    steps: [
      [["Fill the night with large triangles", '<path d="M0 0H1200V560H0Z" fill="#17324d"/><path d="M0 0L420 560H0Z" fill="#1f4262"/><path d="M1200 0L760 560H1200Z" fill="#1f4262"/><path class="x" d="M600 0L420 560H760Z" fill="#234b6d"/>'],
        ["Draw the round moon with rings", '<circle cx="600" cy="230" r="150" fill="#f0b13c"/><circle cx="600" cy="230" r="196" fill="none" stroke="#f0b13c" stroke-width="7"/><circle cx="600" cy="230" r="236" fill="none" stroke="#f0b13c" stroke-width="3"/>']],
      [["Draw the ground and pointed trees", '<path d="M0 560H1200V900H0Z" fill="#2b6777"/><path d="M60 600L150 300 240 600ZM210 620L280 400 350 620ZM960 600L1050 280 1140 600ZM860 620L925 410 990 620Z" fill="#3e8a86"/><path class="x" d="M150 300L240 600H150ZM280 400L350 620H280ZM1050 280L1140 600H1050ZM925 410L990 620H925Z" fill="#235562"/>'],
        ["Draw the fox's body with a big tail", '<path d="M600 460L780 820H420Z" fill="#e2662b"/><path d="M600 460L780 820H600Z" fill="#b8431b"/><path d="M600 600L680 820H520Z" fill="#f4efe6"/><path d="M770 800L1010 560 990 800Z" fill="#e2662b"/><path d="M1010 560L1000 680 916 654Z" fill="#f4efe6"/>']],
      [["Draw the fox's head", '<path d="M440 330H760L600 560Z" fill="#e2662b"/><path d="M600 330H760L600 560Z" fill="#cc541f"/><path d="M440 330L450 190 550 330ZM760 330L750 190 650 330Z" fill="#b8431b"/><path class="x" d="M462 318L466 240 520 318ZM738 318L734 240 680 318Z" fill="#14202b"/>'],
        ["Draw small stars and diamonds", '<path d="M130 90l12 28 28 12-28 12-12 28-12-28-28-12 28-12zM330 170l9 21 21 9-21 9-9 21-9-21-21-9 21-9zM1010 90l12 28 28 12-28 12-12 28-12-28-28-12 28-12zM880 200l8 18 18 8-18 8-8 18-8-18-18-8 18-8z" fill="#f4efe6"/><path d="M110 760l40-46 40 46-40 46zM250 800l28-32 28 32-28 32zM1040 850l30-34 30 34-30 34z" fill="#f0b13c"/>']],
      [["Draw the white cheeks, and paws", '<path d="M440 330L600 470 548 486ZM760 330L600 470 652 486Z" fill="#f4efe6"/><path d="M500 820L545 756 590 820ZM610 820L655 756 700 820Z" fill="#14202b"/>'],
        ["Draw eyes, nose and leaves in the grass", '<path d="M508 382l54 20-46 16zM692 382l-54 20 46 16z" fill="#14202b"/><path d="M572 520H628L600 560Z" fill="#14202b"/><path d="M330 850l18-70 18 70zM366 850l24-50 12 50zM800 860l16-60 18 60zM836 860l24-44 10 44z" fill="#3e8a86"/>']]
    ] }
];
