// Concord 742 pre-campaign public accreditation assessments, authored
// institutional canon, not fabricated measurements of currently simulated faculty.
const policy=(values,capacity,tuition,paths)=>({audit:Object.fromEntries(['faculty','training','resources','opportunities','studentSupport'].map((k,i)=>[k,values[i]])),capacity,tuition,paths});
const professional=minimum=>({kind:'professional',subject:'research',minimum});
const arcane=subject=>({kind:'arcane',subject});
const runic=subject=>({kind:'runic',subject});
export const academyPolicies={
 asteria:policy([96,98,94,93,78],8,8,[professional(45),arcane('academy-flame-lance'),runic('structure-bind')]),
 dravaryn:policy([89,94,83,89,76],9,6,[professional(35),arcane('academy-flame-lance'),runic('structure-bind')]),
 valedorn:policy([84,81,85,90,80],12,4,[professional(25),arcane('academy-luminous-lance'),runic('structure-bind')]),
 elaris:policy([86,83,73,76,92],14,3,[professional(20),arcane('academy-luminous-lance'),runic('structure-bind')]),
 lythria:policy([76,68,86,84,85],18,1,[{kind:'open'}])
};
