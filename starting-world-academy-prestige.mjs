// Concord 742 pre-campaign public accreditation assessments, authored
// institutional canon, not fabricated measurements of currently simulated faculty.
const policy=(values,capacity,tuition,paths)=>({audit:Object.fromEntries(['faculty','training','resources','opportunities','studentSupport'].map((k,i)=>[k,values[i]])),capacity,tuition,paths});
const professional=(minimum,profession='scholarship',subject='research')=>({kind:'professional',profession,subject,minimum});
const arcane=(subject,...additional)=>({kind:'arcane',subject,...(additional.length?{additional}:{})});
const runic=(subject,...additional)=>({kind:'runic',law:'foundation-runic',subject,...(additional.length?{additional}:{})});
export const academyPolicies={
 asteria:policy([96,98,94,93,78],8,8,[professional(45),professional(45,'guild-service','assessment'),arcane('academy-flame-lance','academy-luminous-lance'),runic('structure-bind','light-illuminate')]),
 dravaryn:policy([89,94,83,89,76],9,6,[professional(35),professional(35,'guild-service','administration'),arcane('academy-flame-lance'),runic('structure-bind')]),
 valedorn:policy([84,81,85,90,80],12,4,[professional(25),professional(25,'governance','administration'),arcane('academy-luminous-lance'),runic('structure-bind')]),
 elaris:policy([86,83,73,76,92],14,3,[professional(20),professional(20,'guild-service','assessment'),arcane('academy-luminous-lance'),runic('structure-bind')]),
 lythria:policy([76,68,86,84,85],18,1,[{kind:'open'}])
};
