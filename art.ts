// Original print plates, compiled once as inert images. No markup from storage or prompts.
const ink = "#1c1a36",
	paper = "#fff8e6",
	yellow = "#ffcf46",
	pink = "#ff6678",
	mint = "#59ebbe";
function star(x: number, y: number, r: number, fill = paper) {
	return `<path transform="translate(${x} ${y}) scale(${r / 12})" fill="${fill}" stroke-width="2.3" d="M0-12Q2-2 11 0Q2 2 0 12Q-2 2-11 0Q-2-2 0-12Z"/>`;
}
function bot(x: number, y: number, angle: number, scale: number, shell: string, eyes: string) {
	return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
        <path d="M0-25v-16"/><circle cy="-43" r="6" fill="${pink}"/>
        <rect x="-52" y="-9" width="104" height="26" rx="7" fill="#6253b7"/>
        <rect x="-44" y="-29" width="88" height="66" rx="22" fill="#574c9d"/>
        <rect x="-44" y="-33" width="88" height="64" rx="22" fill="${shell}"/>
        <path d="M-36-14Q-32-27-17-26h14" stroke="#fff" opacity=".8" fill="none"/>
        <rect x="-34" y="-21" width="68" height="42" rx="14" fill="#242441"/>
        <path d="${eyes}" stroke="${mint}" stroke-width="6" fill="none"/>
        <path d="M-29 10h5m48 0h5" stroke="${pink}"/>
      </g>`;
}
const COVERS = {
	lab01: {
		colors: ["#6be9ce", "#37bcce"],
		art: `<g transform="translate(10 4) scale(.94) rotate(-8 160 80)">
          <path d="M115 49C81 44 75 76 66 115Q62 147 85 146C100 145 112 125 123 117H197C208 124 218 145 235 146Q259 146 253 115C246 80 238 44 206 48Z" fill="#7666d5"/>
          <path d="M114 40C85 37 76 65 67 106Q61 142 87 136C100 133 113 107 127 106H193C209 108 221 135 235 136Q259 138 253 106C243 65 237 36 206 40Z" fill="#fff7e6"/>
          <path d="M72 111Q78 90 87 70M234 65l11 41" stroke="#d9d1e9" stroke-width="6"/>
          <path d="M137 41V27h46v14" fill="#fd7771"/><path d="M144 18q16-14 32 0m-23 5q7-6 14 0" stroke-width="4" fill="none"/>
          <rect x="125" y="52" width="70" height="38" rx="8" fill="#7366bb"/><rect x="129" y="51" width="62" height="33" rx="6" fill="#282644"/>
          <path d="M138 61h44v14h-44zm46 4h2v6h-2" fill="none" stroke="#77ffd3" stroke-width="2"/>
          <path d="M143 65h4v6h-4zm8 0h4v6h-4zm8 0h4v6h-4zm8 0h4v6h-4z" fill="#77ffd3" stroke="none"/>
          <path fill="#504e77" d="M97 59h11v11h11v11h-11v11H97V81H86V70h11z"/>
          <circle cx="211" cy="83" r="9" fill="#ff6b76"/><circle cx="228" cy="67" r="9" fill="#ffcf40"/>
          <path d="M146 98h8m12 0h8" stroke-width="5"/><path d="M210 79h1m16-16h1" stroke="#fff"/>
        </g><path fill="#ffdc4d" d="M237 12l-13 21h13l-6 17 28-26h-14l9-12z"/>${star(60, 72, 11)}`,
	},
	lab02: {
		colors: ["#c5afff", "#9382ef"],
		art: `<g transform="rotate(-7 155 80)">
          <rect x="76" y="31" width="164" height="108" rx="11" fill="#6357b1"/>
          <rect x="76" y="22" width="164" height="110" rx="11" fill="#fff9e8"/>
          <path d="M77 44h162M87 34h1m9 0h1m9 0h1"/><path d="M133 34h58" stroke="#cdc3dd" stroke-width="5"/>
          <circle cx="122" cy="69" r="13" fill="#ffc744"/>
          <path d="M92 112l40-35 23 18 27-34 40 51z" fill="#8adffc"/>
          <path d="M92 112l40-35 23 18 11 17z" fill="#5be6b4"/>
          <path d="M166 81l16-20 15 19-11-3-6 6-6-5z" fill="#fff"/>
          <path d="M154 62C109 37 92 78 108 88c16 11 55 2 44-17-10-16-29-14-40-8" fill="none" stroke="#ff566e" stroke-width="4"/>
        </g>
        <g transform="rotate(38 222 85)"><rect x="210" y="20" width="24" height="101" rx="6" fill="#ff8291"/>
          <path d="M210 42h24v76l-12 23-12-23z" fill="#ffce43"/><path d="M210 36h24v10h-24z" fill="#ded9ff"/>
          <path d="M217 50v60" stroke="#fff2a1" stroke-width="4"/><path d="M210 117l8-4 5 4 5-4 6 4-12 24z" fill="#ffdbac"/>
          <path d="M218 133h8l-4 8z" fill="#1c1a36"/></g>
        <path d="M54 79l13 46 9-14 13 14 8-8-13-14 16-5z" fill="#51e4f7"/>${star(248, 31, 11)}`,
	},
	lab03: {
		colors: ["#ffcf95", "#ff9478"],
		art: `<g transform="rotate(-16 139 84)"><rect x="90" y="27" width="109" height="116" rx="6" fill="#6b62cf"/><rect x="86" y="22" width="109" height="115" rx="6" fill="#a795ff"/></g>
        <g transform="rotate(7 154 81)">
          <path d="M105 24Q105 16 113 16h82l26 26v88q0 8-8 8H113q-8 0-8-8Z" fill="#eec5ab"/>
          <path d="M102 22Q102 14 110 14h82l26 26v87q0 8-8 8H110q-8 0-8-8Z" fill="#fff9e8"/>
          <path d="M192 14v21q0 5 5 5h21" fill="#ffcf49"/>
          <path d="M117 37h35" stroke-width="6"/><path d="M118 53h67M118 88h69M118 101h39M118 116h58" stroke="#68607e"/>
          <path d="M115 69h78" stroke="#61e9bc" stroke-width="15"/><path d="M119 69h67"/>
          <path d="M114 62v15m79-15v15" stroke="#0a8877"/><circle cx="114" cy="60" r="4" fill="#0a8877" stroke="none"/>
        </g><path d="M194 74h48q14 0 14 14v24q0 14-14 14h-22l-22 15 3-15h-7q-14 0-14-14V88q0-14 14-14Z" fill="#be3e62"/>
        <path d="M194 68h48q14 0 14 14v24q0 14-14 14h-24l-20 16 3-16h-7q-14 0-14-14V82q0-14 14-14Z" fill="#ff657d"/>
        <path d="M192 78h13" stroke="#ffafae"/><path d="M200 94h1m16 0h1m16 0h1" stroke-width="8"/>${star(73, 48, 13)}`,
	},
	lab04: {
		colors: ["#8fdfff", "#5d9cf0"],
		art: `<g transform="rotate(-7 144 80)">
          <rect x="66" y="31" width="163" height="106" rx="10" fill="#50448a"/>
          <rect x="66" y="24" width="163" height="106" rx="10" fill="#fff9ec"/>
          <path d="M66 46h163M79 35h1m9 0h1m9 0h1"/><path d="M79 56h136v26H79z" fill="#ffafb2" stroke="none"/>
          <path d="M79 87h136v27H79z" fill="#76eac2" stroke="none"/>
          <path d="M87 69h12m12 0h21m9 0h41M87 100h12m-6-6v12m18-6h14m9 0h32"/>
        </g><g transform="rotate(-42 207 79)">
          <rect x="199" y="109" width="16" height="46" rx="6" fill="#ff707e"/><path d="M200 124h14"/>
          <circle cx="207" cy="78" r="40" fill="#dc9142"/><circle cx="207" cy="74" r="40" fill="#ffcf46"/>
          <circle cx="207" cy="74" r="30" fill="#acfbfb"/><path d="M185 74q2-18 23-21m6 1 3 1" stroke="#fff" fill="none" stroke-width="5"/>
          <path d="M191 68v14h29" fill="none" stroke-width="6"/>
        </g>${star(59, 119, 11)}`,
	},
	lab05: {
		colors: ["#ffb3c7", "#ed7e93"],
		art: `<path d="M212 118c41 13 50-8 31-17s-7-36 15-30" fill="none" stroke-width="5"/>
        <g transform="rotate(5 155 84)">
          <rect x="104" y="16" width="127" height="99" rx="12" fill="#a18ac5"/>
          <path d="M216 39h6m-6 8h6m-6 8h6m-6 8h6m-6 8h6"/>
          <rect x="83" y="16" width="127" height="99" rx="12" fill="#ffeaca"/>
          <rect x="94" y="26" width="105" height="67" rx="12" fill="#72658c"/>
          <rect x="99" y="31" width="95" height="59" rx="10" fill="#203247"/>
          <path d="M116 48l14 12-14 12m26 0h23" fill="none" stroke="#76ffc5" stroke-width="6"/>
          <path d="M159 39h17m6 0h1" stroke="#627789"/><path d="M100 104h30" stroke-width="5"/>
          <circle cx="187" cy="104" r="4" fill="#63e4b4" stroke-width="2"/>
          <path d="M85 116h131l-12 21H67z" fill="#fff5de"/><path d="M67 137h137l12-21v9l-12 20H67Z" fill="#a18ac5"/>
          <path d="M93 123h5m6 0h4m6 0h5m6 0h4m6 0h4m6 0h4m6 0h4m6 0h4m6 0h4m6 0h7m-105 7h12m10 0h50m9 0h19"/>
        </g><path d="M67 49 49 38m16 25-20 2m30-27-8-19"/>${star(250, 55, 12, yellow)}`,
	},
	lab06: {
		colors: ["#ffe589", "#ffa949"],
		art: `<path d="M102 92q58-71 116 0" stroke-dasharray="5 7" fill="none"/>
        ${bot(90, 69, -17, 0.76, "#9a93ff", "M-21 1q6-14 12 0M9 1q6-14 12 0")}
        ${bot(230, 69, 17, 0.76, "#ff9692", "M-20-4l10 5-10 5M15-4v8")}
        ${bot(160, 99, 0, 1.19, paper, "M-16-6v10M16-6v10")}
        <path d="M153 108q7 7 14 0" fill="none" stroke="#64eebe" stroke-width="3"/>${star(154, 29, 14)}${star(61, 119, 9)}`,
	},
	lab07: {
		colors: ["#99ecbb", "#3db9ae"],
		art: `<path d="M33 115C112 89 70 33 56 68C45 99 129 77 179 39" fill="none" stroke-dasharray="5 7"/>
        <g transform="rotate(11 138 104)"><rect x="75" y="73" width="119" height="68" rx="8" fill="#e39151"/>
          <rect x="75" y="68" width="119" height="68" rx="8" fill="#ffcc44"/>
          <path d="M80 132l49-40q6-5 12 0l48 40" fill="#ffe173"/>
          <path d="M79 71l48 37q8 6 16 0l48-37" fill="#fff1b1"/></g>
        <g transform="rotate(5 193 64)"><path d="M121 58l142-47-48 112-40-35-32 17 9-35Z" fill="#9184eb"/>
          <path d="M121 58l142-47-48 112-49-47 97-65-111 59Z" fill="#fffae7"/>
          <path d="M143 105l23-29 13 12Z" fill="#736cca"/><path d="M224 78l15-32" stroke="#cfcaee" stroke-width="5"/></g>${star(110, 36, 13)}${star(251, 117, 10, yellow)}`,
	},
	lab08: {
		colors: ["#c4acff", "#8989f4"],
		art: `<g transform="rotate(-6 160 80)">
          <rect x="70" y="29" width="180" height="111" rx="18" fill="#514798"/>
          <rect x="70" y="20" width="180" height="110" rx="18" fill="#ddd7ff"/>
          <rect x="81" y="33" width="133" height="83" rx="11" fill="#242149"/>
          <path d="M102 36v77m22-77v77m22-77v77m22-77v77m22-77v77M85 55h125M85 77h125M85 99h125" stroke="#484075" stroke-width="1.6"/>
          <path d="M89 84h18l10-18 14 35 17-55 15 38 11-15 8 15h22" stroke="#7affc7" stroke-width="5" fill="none"/>
          <circle cx="231" cy="52" r="10" fill="#ffbd46"/><path d="M231 52l5-5"/>
          <circle cx="231" cy="84" r="10" fill="#ff7a82"/><path d="M231 84l-4-5M226 105h10m-10 6h10"/>
        </g><path d="M55 78l-16-6m18 18-18 3m227-29 13-9"/>${star(77, 37, 15, yellow)}${star(253, 123, 12)}`,
	},
	lab09: {
		colors: ["#99d8ff", "#5f94ed"],
		art: `<g transform="rotate(-9 157 80)">
          <rect x="100" y="27" width="121" height="118" rx="12" fill="#50488e"/>
          <path d="M110 19h87l24 24v83q0 10-10 10H110q-10 0-10-10V29q0-10 10-10z" fill="#a89bff"/>
          <path d="M122 19h65v35h-65z" fill="#eee7ff"/><path d="M164 19h11v27h-11z" fill="#413970"/>
          <path d="M117 135V76q0-6 6-6h75q6 0 6 6v59" fill="#fff6da"/><path d="M128 84h61m-61 12h49m-49 12h40"/>
        </g>
        <circle cx="204" cy="98" r="45" fill="#ffa647"/><circle cx="204" cy="95" r="40" fill="#fff9df"/>
        <path d="M204 62v6m0 54v6m-33-33h6m54 0h6M204 76v19l14 8" stroke-width="4" fill="none"/>
        <path d="M89 49C46 75 63 127 96 132l-4 12 33-13-21-27-4 13C76 112 67 76 89 49z" fill="#ffdd51"/>${star(245, 40, 11)}`,
	},
	lab10: {
		colors: ["#ffe586", "#f2b260"],
		art: `<g transform="rotate(-8 153 80)">
          <rect x="76" y="30" width="157" height="111" rx="14" fill="#8d70b8"/>
          <rect x="76" y="22" width="157" height="111" rx="14" fill="#fff7df"/>
          <path d="M93 36h1m121 0h1M93 119h1m121 0h1" stroke-width="5"/>
          <path d="M115 43v70m39-70v70m39-70v70" stroke-width="8"/>
          <rect x="102" y="52" width="26" height="28" rx="6" fill="#ff7b7c"/><path d="M103 65h24"/>
          <rect x="141" y="81" width="26" height="28" rx="6" fill="#b498ff"/><path d="M142 94h24"/>
          <rect x="180" y="39" width="26" height="28" rx="6" fill="#62e7bf"/><path d="M181 52h24"/>
        </g><g transform="rotate(11 225 113)"><path d="M207 105V85a18 18 0 0 1 36 0v21h-10V85a8 8 0 0 0-16 0v20z" fill="#fffaf2"/>
          <rect x="195" y="96" width="60" height="48" rx="9" fill="#27a492"/><rect x="195" y="92" width="60" height="47" rx="9" fill="#5bf3c4"/>
          <circle cx="225" cy="112" r="5" fill="#1c1a36"/><path d="M225 115v9" stroke-width="6"/></g>${star(64, 52, 12)}`,
	},
	lab11: {
		colors: ["#ffb391", "#ff7680"],
		art: `<path d="M157 89l-37 56h11l30-44 30 44h11l-37-56z" fill="#fff3cb"/>
        <circle cx="161" cy="91" r="14" fill="#ffd249"/><circle cx="161" cy="91" r="4" fill="#41396c"/>
        <g transform="rotate(-23 160 73)">
          <rect x="70" y="62" width="56" height="24" rx="8" fill="#5e5b97"/>
          <rect x="64" y="58" width="14" height="32" rx="6" fill="#fee6c5"/>
          <rect x="99" y="54" width="60" height="40" rx="5" fill="#ffca3e"/>
          <path d="M128 48h95v52h-95q-9 0-9-9V57q0-9 9-9z" fill="#917de0"/>
          <path d="M121 85h101v12h-96l-5-5z" fill="#7561c2" stroke="none"/>
          <path d="M132 57h42m8 0h5" stroke="#dfceff" stroke-width="5"/>
          <path d="M206 42h20v64h-20q-12-3-12-32t12-32" fill="#ffdf77"/>
          <ellipse cx="226" cy="74" rx="17" ry="32" fill="#fff5d7"/><ellipse cx="226" cy="74" rx="11" ry="24" fill="#57e9d2"/>
          <path d="M223 60q-3 4-3 14" stroke="white" fill="none"/>
        </g>${star(81, 50, 17, yellow)}${star(111, 28, 8)}${star(258, 87, 13)}`,
	},
	lab12: {
		colors: ["#9ae5d5", "#49b4c9"],
		art: `<g transform="rotate(-6 160 86)">
          <path d="M72 88V47q0-10 10-10h151q10 0 10 10v41z" fill="#d8545e"/>
          <path d="M90 83l32-34q-5-27 22-32l-10 16 11 10 17-12q-1 28-28 26l-29 35z" fill="#eae8fc"/>
          <path d="M166 82V55l15-1q-10-20 7-21 16 0 8 20h16v17q23-9 23 8 0 16-22 8v19h-47z" fill="#ad90ff"/>
          <path d="M79 81h161l-8 53q-1 7-9 7H96q-8 0-9-7z" fill="#e05a49"/>
          <path d="M79 81h161l-7 44q-1 7-9 7H95q-8 0-9-7z" fill="#ff904d"/>
          <rect x="70" y="77" width="179" height="21" rx="5" fill="#ffcb50"/>
          <rect x="98" y="83" width="17" height="26" rx="4" fill="#fff4d0"/><rect x="205" y="83" width="17" height="26" rx="4" fill="#fff4d0"/>
          <rect x="136" y="89" width="47" height="34" rx="7" fill="#262140"/>
          <path d="M151 106h17m-8-8v16" stroke="#8affce" stroke-width="5"/>
        </g>${star(72, 46, 13, yellow)}${star(239, 31, 11)}`,
	},
	lab13: {
		colors: ["#cbb8ff", "#9382f3"],
		art: `<g transform="rotate(-7 160 80)">
          <path d="M77 100V42L158 13L240 42V101L158 135Z" fill="#8dcbff"/>
          <path d="M77 42L158 76L240 42L158 13Z" fill="#b3f8ff"/><path d="M158 76V135L240 101V42Z" fill="#62a1f0"/>
          <path d="M93 42L158 19L217 40" stroke="white" stroke-width="5"/>
          <path d="M79 75L158 109L239 75V106L158 142L79 106Z" fill="#ef8a4a"/>
          <path d="M79 75L158 109V142L79 106Z" fill="${yellow}"/>
          <path d="M70 72L158 109L248 72V88L158 124L70 88Z" fill="#ffe98b"/><path d="M158 109V124M91 103l10 4M216 109l12-5"/>
          <rect x="114" y="37" width="91" height="65" rx="13" fill="#5f53a2"/><rect x="114" y="31" width="91" height="65" rx="13" fill="${paper}"/>
          <rect x="123" y="40" width="73" height="47" rx="7" fill="#252341"/>
          <path d="M143 54l-9 9 9 9m32-18 9 9-9 9m-11-23-9 28" stroke="${mint}" stroke-width="5"/>
          <path d="M88 54v11m144-12v11" stroke="white" stroke-width="5"/>
        </g>${star(72, 45, 15, yellow)}${star(254, 100, 12)}<path d="M215 25l3-12m5 15 11-9"/>`,
	},
	lab14: {
		colors: ["#ffdb83", "#ff9460"],
		art: `<g transform="rotate(7 160 80)">
          <rect x="77" y="29" width="166" height="111" rx="14" fill="#524c9b"/>
          <rect x="77" y="20" width="166" height="111" rx="14" fill="#a594fa"/>
          <path d="M86 34h17m7 0h2M88 116v-5m144 5v-5" stroke="${paper}"/>
          <rect x="88" y="44" width="144" height="55" rx="10" fill="${paper}"/>
          <path d="M113 54h94v35h-94z" fill="#545074"/>
          <path d="M115 71h92" stroke="${pink}" stroke-width="14"/>
          ${[117, 203].map((x) => `<g transform="translate(${x} 71)"><circle r="22" fill="#28223f"/><circle r="14" fill="${mint}"/><circle r="5" fill="${paper}"/><path d="M0-14v4M-12 7l4-3m16 0 4 3"/></g>`).join("")}
          <path d="M109 131l8-24h86l8 24z" fill="#8376d6"/><circle cx="132" cy="119" r="4" fill="${paper}"/><circle cx="186" cy="119" r="4" fill="${paper}"/>
          <path d="M212 20a28 28 0 1 1 -7 37l-7 5 1-23 22 7-7 5a16 16 0 1 0 1-19z" fill="${mint}"/>
        </g>${star(62, 82, 14)}${star(249, 121, 12, yellow)}`,
	},
	lab15: {
		colors: ["#99dfef", "#4d9cf5"],
		art: `<g transform="rotate(-6 155 80)">
          <path d="M111 42l7-19h58l9 19" fill="#f07e63"/><rect x="84" y="30" width="23" height="16" rx="5" fill="${yellow}"/>
          <rect x="68" y="43" width="166" height="93" rx="16" fill="#874c75"/><rect x="68" y="38" width="166" height="90" rx="16" fill="${paper}"/>
          <path d="M68 66h166v45H68z" fill="${pink}"/><rect x="188" y="46" width="31" height="13" rx="4" fill="#70e9ca"/>
          <circle cx="145" cy="84" r="46" fill="#6860ad"/><circle cx="145" cy="80" r="44" fill="#e2d7ff"/>
          <circle cx="145" cy="80" r="34" fill="#302955"/><circle cx="145" cy="80" r="23" fill="#6e77dd"/><circle cx="145" cy="80" r="14" fill="#363668"/>
          <circle cx="135" cy="69" r="7" stroke="none" fill="white"/><path d="M164 87l-5 8" stroke="${mint}" stroke-width="5"/>
        </g><g transform="rotate(13 217 105)"><rect x="188" y="70" width="64" height="72" rx="4" fill="${paper}"/>
        <path d="M196 79h48v45h-48z" fill="#88d3fa"/><circle cx="231" cy="91" r="6" stroke="none" fill="${yellow}"/>
        <path d="M196 113l15-16 14 15 8-6 11 11v7h-48Z" fill="${mint}"/></g>
        ${star(232, 31, 17, yellow)}${star(66, 118, 9)}`,
	},
	lab16: {
		colors: ["#ffe599", "#f7b64b"],
		art: `<g transform="rotate(-7 160 85)">
          <path d="M66 102L90 51h137l26 51v31H66Z" fill="#514684"/>
          <rect x="112" y="28" width="102" height="89" rx="9" fill="#a197ff" transform="rotate(14 163 72)"/>
          <rect x="93" y="19" width="110" height="98" rx="10" fill="${paper}"/>
          ${[38, 60, 82].map((y, i) => `<g transform="translate(112 ${y})"><circle r="7" fill="${i === 0 ? mint : paper}"/><path d="M17 0h${[46, 59, 38][i]}" stroke="#8c7cbd" stroke-width="6"/></g>`).join("")}
          <path d="M67 93h54l10 16h55l10-16h57v37q0 10-10 10H77q-10 0-10-10Z" fill="#2e999c"/>
          <path d="M67 93h54l10 16h55l10-16h57v29q0 10-10 10H77q-10 0-10-10Z" fill="${mint}"/>
          <path d="M80 104h17m112 16h25" stroke="white" stroke-width="4"/>
          <path d="M205 66a30 30 0 1 1 19 6l-21 10z" fill="${pink}"/>
          <path d="M213 38c0-13 21-13 21 0 0 8-11 7-11 13m0 9v.1" stroke="white" stroke-width="6"/>
        </g>${star(70, 51, 13)}${star(255, 99, 10)}`,
	},
	lab17: {
		colors: ["#ffb1ce", "#ee79a6"],
		art: `<g transform="rotate(-5 155 80)">
          <rect x="65" y="34" width="168" height="103" rx="12" fill="#5c5298"/><rect x="65" y="26" width="168" height="103" rx="12" fill="${paper}"/>
          <path d="M65 49h168M79 38h1m10 0h1m10 0h1"/>
          <path d="M78 61h132v54H78Z" fill="#c6bcfa"/><path d="M78 61h73v54H78Z" fill="${mint}" stroke="none"/>
          <path d="M78 61h132v54H78Z"/><path d="M89 72h27m-27 11h40m-40 11h26" stroke="white" stroke-width="5"/>
        </g><g transform="rotate(17 197 86)">
          <path d="M222 40h17q7 0 7 7v13q0 6-7 8l-39 10v21" stroke-width="9"/>
          <path d="M222 40h17q7 0 7 7v13q0 6-7 8l-39 10v21" stroke="${paper}" stroke-width="3"/>
          <rect x="145" y="21" width="88" height="35" rx="9" fill="#efa543"/>
          <path d="M145 44V30q0-9 9-9h70q9 0 9 9v14h-14v14a6 6 0 0 1-12 0V44h-27v7a5 5 0 0 1-10 0v-7Z" fill="${yellow}"/>
          <path d="M155 30h48" stroke="${paper}" stroke-width="4"/>
          <rect x="189" y="86" width="22" height="55" rx="9" fill="#8665c9"/><rect x="188" y="85" width="24" height="11" rx="5" fill="${yellow}"/>
          <path d="M196 103v20" stroke="${paper}" stroke-width="3"/>
        </g>${star(68, 36, 13, yellow)}${star(248, 111, 14)}`,
	},
};

const sims = [
	{
		colors: ["#94efd3", "#4dbcd2"],
		art: `<g transform="rotate(-6 160 80)">
          <rect x="68" y="28" width="184" height="111" rx="14" fill="#6559a8"/>
          <rect x="68" y="20" width="184" height="111" rx="14" fill="${paper}"/>
          ${[34, 77]
					.map(
						(y, n) => `<g transform="translate(81 ${y})"><rect width="158" height="34" rx="7" fill="#2c2853"/>
          ${[9, 39, 69, 99].map((x) => `<rect x="${x}" y="8" width="24" height="18" rx="3" stroke="none" fill="${n ? mint : pink}"/>`).join("")}
          <path d="${n ? "M132 17l5 5 10-11" : "M134 11l12 12m0-12-12 12"}" stroke="${paper}" stroke-width="4"/></g>`,
					)
					.join("")}
          <path d="M86 121h34m78 0h2m10 0h2m10 0h2"/></g>${star(69, 46, 14, yellow)}${star(256, 106, 12)}`,
	},
	{
		colors: ["#c9afff", "#8988f7"],
		art: `<path d="M160 73v18M97 115V91h126v24" stroke-width="7"/><path d="M160 73v18M97 115V91h126v24" stroke="${paper}"/>
          ${bot(160, 51, 0, 0.84, paper, "M-17-7v12M17-7v12")}${bot(97, 117, -8, 0.72, yellow, "M-20 0h11M10 0h11")}${bot(223, 117, 8, 0.72, pink, "M-19 3q5-12 10 0M10 3q5-12 10 0")}
          ${star(63, 64, 10)}${star(239, 43, 15, yellow)}`,
	},
	{
		colors: ["#ffce94", "#ff907a"],
		art: `<g transform="rotate(-12 160 80)"><path d="M31 84h59m143 0h58" stroke-width="15"/><path d="M31 84h59m143 0h58" stroke="#58498e" stroke-width="8"/>
          <rect x="68" y="64" width="37" height="40" rx="7" fill="${yellow}"/><rect x="212" y="64" width="37" height="40" rx="7" fill="${mint}"/>
          <path d="M122 66h42v12h-42zm0 25h42v12h-42z" fill="${paper}"/>
          <rect x="88" y="46" width="49" height="76" rx="9" fill="#8977df"/><path d="M98 58v26m10-26v15" stroke="#ded7ff"/>
          <rect x="184" y="46" width="49" height="76" rx="9" fill="${paper}"/><path d="M208 60v46m11-36v34" stroke="#b7aad7"/>
          <path d="M160 27l-13 20h13l-4 15 23-23h-13l8-12Z" fill="${yellow}"/></g>${star(68, 57, 14)}${star(242, 111, 13, mint)}`,
	},
];
const atlas = [
	[
		"#ffbad4",
		"#ee7e9e",
		"#9085ea",
		'<path d="M-22-25h44M-22 25h44M-16-24q0 19 12 24-12 6-12 24h32q0-18-12-24 12-6 12-24Z" fill="#fff8e6"/><path d="M-9-15H9L0-4Zm-1 34L0 9l10 10Z" fill="#ffbd32" stroke="none"/>',
	],
	[
		"#c3afff",
		"#8c81e6",
		"#f6a35f",
		'<path d="M-26-18h20q-7-18 6-18t6 18h20V1q-18-8-18 5t18 5v15H6Q13 9 0 9t-6 17h-20Z" fill="#ffcf46"/>',
	],
	[
		"#90e2ff",
		"#6895eb",
		"#5adaba",
		'<ellipse rx="27" ry="12" transform="rotate(-30)"/><ellipse rx="27" ry="12" transform="rotate(30)"/><circle r="7" fill="#ffcf46"/><circle cx="-22" cy="13" r="5" fill="#ff6678"/><circle cx="23" cy="13" r="5" fill="#ff6678"/>',
	],
	[
		"#ffe88f",
		"#ffb05e",
		"#9381ea",
		'<path d="M-22-15v32c0 14 44 14 44 0v-32Z" fill="#94dbff"/><path d="M-22-5c0 13 44 13 44 0M-22 6c0 13 44 13 44 0"/><ellipse cy="-15" rx="22" ry="9" fill="#fff8e6"/>',
	],
	[
		"#89eacb",
		"#3bb6b5",
		"#ff9a87",
		'<path d="M-14-1v-11a14 14 0 0 1 28 0v11" stroke-width="6"/><rect x="-22" y="-6" width="44" height="32" rx="6" fill="#ffcf46"/><path d="M0 7v8" stroke-width="6"/>',
	],
	[
		"#ffb29a",
		"#f67b80",
		"#79c8fa",
		'<rect x="-27" y="-20" width="54" height="40" rx="6" fill="#282644"/><path d="M-15-7l8 8-8 8m14 0h14" stroke="#59ebbe" stroke-width="5"/>',
	],
	["#c6acff", "#8489f3", "#ffd35d", '<circle r="24" fill="#59ebbe"/><path d="M-12 1l8 9L14-10" stroke-width="6"/>'],
	[
		"#a0e4f9",
		"#58aecf",
		"#fa8f8b",
		'<path d="M-9-18q-10 0-10 10 0 8-7 8 7 0 7 8 0 10 10 10M9-18q10 0 10 10 0 8 7 8-7 0-7 8 0 10-10 10" stroke-width="5"/><path d="M4-12l-8 24" stroke="#ff6971" stroke-width="6"/>',
	],
	[
		"#ffdf8e",
		"#ffa36c",
		"#75d8ba",
		'<path d="M0-27Q9-18 24-18 24 18 0 28 -24 18-24-18-9-18 0-27Z" fill="#9186ee"/><path d="M-11 0l8 8 14-16" stroke="#fff8e6" stroke-width="5"/>',
	],
];
function volume([sky, horizon, jacket, symbol]: string[], i: number) {
	return {
		colors: [sky, horizon],
		art: `<g transform="rotate(${i % 2 ? 7 : -7} 160 80)">
        <rect x="105" y="25" width="117" height="117" rx="9" fill="#605394"/>
        <rect x="106" y="25" width="112" height="111" rx="7" fill="${paper}"/>
        <path d="M127 128h81" stroke="#c4b7d3" stroke-width="2"/>
        <rect x="100" y="15" width="117" height="107" rx="8" fill="${jacket}"/>
        <path d="M117 16v105M106 31h9m-9 10h9m-9 61h9m-9 10h9"/>
        <path d="M185 121v29l9-7 9 7v-29Z" fill="${pink}"/>
        <rect x="129" y="28" width="76" height="77" rx="13" fill="${paper}"/>
        <g transform="translate(167 67) scale(.97)">${symbol}</g></g>
        ${star(74, 62, 15, yellow)}${star(248, 102, 11)}<path d="M66 103l11-5m-8 15 12-2M237 49l10-10m-5 21 12-3"/>`,
	};
}

function image(plate: { colors: string[]; art: string }) {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 160" fill="none" stroke="${ink}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
          <g stroke="none"><path d="M-90 130L147 0h80L-46 162zM-12 160L263 0h20L8 160zM150 160L410 8v18L178 160z" fill="white" opacity=".14"/>
            <circle cx="160" cy="82" r="69" fill="white" opacity=".17"/><ellipse cx="161" cy="146" rx="90" ry="6" fill="${ink}" opacity=".14"/></g>
          <g stroke-width="2" opacity=".75"><circle cx="45" cy="54" r="3"/><circle cx="274" cy="119" r="4"/>
            <path d="M32 101h10m-5-5v10m239-49h9m-4.5-4v8"/><path d="M281 80l9-4M280 87l12 1"/></g>
          ${star(51, 135, 6)}${star(264, 30, 6)}<g >${plate.art}</g>
        </svg>`;
	return {
		src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
		sky: plate.colors[0],
		horizon: plate.colors[1],
	};
}
// A stack of turns and a magnifier, a modular workbench, and two parallel tool lanes.
const memory = {
	colors: ["#ffd3a4", "#ff828d"],
	art: `<g transform="rotate(-8 145 80)">
<path d="M76 64V36Q76 26 86 26h110l19 18v75q0 9-9 9H86q-10 0-10-10z" fill="#7e65d4"/>
<rect x="82" y="16" width="131" height="105" rx="10" fill="${paper}"/>
<path d="M95 36h39m12 0h30M95 49h74m10 0h18" stroke="#8172c9" stroke-width="6"/>
<path d="M96 67h74M96 83h90M96 99h55" stroke="#c3b5ea" stroke-width="7"/>
<path d="M84 16h31v96l-16-10-15 10z" fill="${yellow}"/>
<path d="M93 31h13m-13 8h13"/>
</g><g transform="translate(191 79) rotate(-10)"><path d="M27 31l37 38" stroke-width="22"/><path d="M27 31l37 38" stroke="#7b6edd" stroke-width="15"/>
<circle r="46" fill="${mint}"/><circle r="37" fill="#263154"/>
<path d="M-30-4a30 30 0 0 1 23-25" stroke="white" opacity=".76"/>
<path d="M-23 0l11-10 11 10-11 10zM6-10v20M13-10v20M20-4V4" stroke="${yellow}" stroke-width="4"/>
</g>${star(64, 62, 14)}${star(244, 26, 12, yellow)}`,
};
const builder = {
	colors: ["#9adaff", "#6299ed"],
	art: `<g transform="translate(157 92) rotate(-5)">
<rect x="-92" y="-33" width="184" height="80" rx="12" fill="#6252b6"/>
<rect x="-92" y="-44" width="184" height="81" rx="12" fill="${paper}"/>
${[-70, -22, 26].map((x, i) => `<g transform="translate(${x} -26)"><rect width="40" height="44" rx="6" fill="#292645"/><rect x="5" y="6" width="30" height="7" rx="3" stroke="none" fill="${[pink, yellow, mint][i]}"/><path d="M10 22h20m-20 8h12" stroke="white" stroke-width="2.3"/></g>`).join("")}
<path d="M78-24v12m0 8v2" stroke-width="5"/>
</g><g transform="translate(166 48) rotate(7)"><path d="M-32-29v-9h13v9M17-29v-9h13v9" fill="${yellow}"/>
<rect x="-48" y="-28" width="94" height="54" rx="11" fill="#a283e4"/><rect x="-48" y="-32" width="94" height="48" rx="10" fill="${yellow}"/>
<rect x="-35" y="-22" width="68" height="27" rx="10" fill="#2b2844"/>
<path d="M-17-12v7m32-7v7" stroke="${mint}" stroke-width="6"/></g><path d="M92 36l-9-8m17 3l-1-10m132 21l10-10"/>${star(69, 64, 13)}${star(245, 118, 13, yellow)}`,
};
const relay = {
	colors: ["#ffe27a", "#f4a67e"],
	art: `<g transform="translate(158 80) rotate(-5)">
<rect x="-94" y="-52" width="188" height="118" rx="16" fill="#625294"/><rect x="-94" y="-59" width="188" height="116" rx="16" fill="${paper}"/>
<path d="M-70-31h141m-141 61h141" stroke-width="6" stroke="#8b81bd"/>
<path d="M-48-41h85v20h-85z" fill="${mint}"/><path d="M-48 20h45v20h-45z" fill="${pink}"/>
<circle cx="51" cy="9" r="28" fill="${yellow}"/><path d="M51-9V9l12 7" stroke-width="5"/>
</g>${star(60, 40, 14)}${star(256, 101, 15, mint)}`,
};
export const plates = {
	labs: Object.values(COVERS).map(image),
	sims: [memory, sims[1], sims[0], builder].map(image),
	cards: [...atlas.map(volume), relay, sims[2]].map(image),
};
