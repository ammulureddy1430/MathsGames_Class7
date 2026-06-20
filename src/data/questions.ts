export type NumberLineInteraction={
  kind:'number-line';
  start:number;
  move:number;
  min:number;
  max:number;
};

export type IntegerExpeditionInteraction={
  kind:'integer-expedition';
  mode:'trek'|'peak';
  objective:string;
  start?:number;
  move?:number;
  min:number;
  max:number;
};

export type FractionBuilderInteraction={
  kind:'fraction-builder';
  targetNumerator:number;
  targetDenominator:number;
  buildDenominator:number;
};

export type FractionEmpireInteraction={
  kind:'fraction-empire';
  mode:'forge'|'decimal-gate'|'duel';
  objective:string;
  targetNumerator?:number;
  targetDenominator?:number;
  buildDenominator?:number;
  decimal?:number;
};

export type EquationStep={
  equation:string;
  choices:string[];
  correct:string;
  result:string;
};

export type EquationLockInteraction={
  kind:'equation-lock';
  steps:EquationStep[];
  solution:number;
};

export type AngleSniperInteraction={
  kind:'angle-sniper';
  target:number;
  start:number;
};

export type TriangleArenaInteraction={
  kind:'triangle-arena';
  mode:'angle'|'classify'|'property';
  target:number|string;
  start?:number;
  fixedAngles?:[number,number];
  sides?:[number,number,number];
};

export type BubbleShooterInteraction={
  kind:'bubble-shooter';
  palette:string;
};

export type DataDetectiveInteraction={
  kind:'data-detective';
  display:'bars'|'mean'|'frequency'|'median'|'range';
  values:number[];
  labels?:string[];
};

export type CongruenceMatchInteraction={
  kind:'congruence-card';
  evidence:'SSS'|'SAS'|'ASA'|'RHS'|'AAA';
  sideLabels?:string[];
};

export type ConstructionLabInteraction={
  kind:'construction-lab';
  mode:'beams'|'tool'|'kit'|'lengths'|'unique';
  sides?:number[];
};

export type ExpressionFactoryInteraction={
  kind:'expression-factory';
  mode:'combine'|'count'|'substitute'|'like'|'simplify';
  tokens:string[];
};

export type ExponentTowerInteraction={
  kind:'exponent-tower';
  base:string;
  exponent:string;
  chargeLabel:string;
};

export type QuadrilateralCityInteraction={
  kind:'quadrilateral-city';
  district:'bridge'|'tower'|'permit';
  clue:string;
};

export type FarmBuilderInteraction={
  kind:'farm-builder';
  mode:'perimeter'|'area'|'side';
  length?:number;
  breadth?:number;
  area?:number;
  clue:string;
};

export type SpaceColonyInteraction={
  kind:'space-colony';
  mode:'vertices'|'surface'|'net';
  module:'cube'|'cylinder'|'cube-net';
  objective:string;
};

export type MirrorQuestInteraction={
  kind:'mirror-quest';
  mode:'rotation'|'axes'|'reflection';
  shape:'hexagon'|'square'|'arrow';
  objective:string;
};

export type Question={
  prompt:string;
  options:string[];
  answer:number;
  hint:string;
  explanation?:string;
  visual?:string;
  interaction?:NumberLineInteraction|IntegerExpeditionInteraction|FractionBuilderInteraction|FractionEmpireInteraction|EquationLockInteraction|AngleSniperInteraction|TriangleArenaInteraction|BubbleShooterInteraction|DataDetectiveInteraction|CongruenceMatchInteraction|ConstructionLabInteraction|ExpressionFactoryInteraction|ExponentTowerInteraction|QuadrilateralCityInteraction|FarmBuilderInteraction|SpaceColonyInteraction|MirrorQuestInteraction;
};
export const questions:Record<number,Question[]>={
1:[{prompt:'Cross the ridge: start at −3 and climb 7 camps to the right.',options:['−10','−4','4','10'],answer:2,hint:'A positive move goes right. Count 7 jumps from −3.',explanation:'−3 + 7 = 4. The explorer reaches Camp 4.',interaction:{kind:'integer-expedition',mode:'trek',objective:'Climb 7 camps to the right',start:-3,move:7,min:-5,max:5}},{prompt:'An avalanche pushes the climber 9 levels down from Camp 5.',options:['14','4','−4','−14'],answer:2,hint:'Descent means subtract. Count 9 levels below 5.',explanation:'5 − 9 = −4. The climber anchors safely at Camp −4.',interaction:{kind:'integer-expedition',mode:'trek',objective:'Descend 9 camps and find shelter',start:5,move:-9,min:-5,max:5}},{prompt:'The rescue beacon must go on the greatest camp. Choose the highest camp.',options:['−8','−2','0','−1'],answer:2,hint:'Numbers farther right are greater.',explanation:'Camp 0 is greater than every negative camp, so the rescue beacon activates there.',interaction:{kind:'integer-expedition',mode:'peak',objective:'Place the beacon at the greatest camp',min:-8,max:0}}],
2:[{prompt:'Forge a shield equal to 3/4 and breach the castle gate.',options:['6/8','6/7','4/5','9/16'],answer:0,hint:'The new shield has twice as many pieces, so charge twice as many pieces.',explanation:'3/4 and 6/8 cover the same amount. The equivalent shield opens the castle gate.',interaction:{kind:'fraction-empire',mode:'forge',objective:'Forge an equivalent 8-part shield',targetNumerator:3,targetDenominator:4,buildDenominator:8}},{prompt:'The decimal gate is sealed with 0.6. Choose its simplest fraction key.',options:['6/100','3/5','6/5','1/6'],answer:1,hint:'0.6 = 6/10, then simplify by dividing both parts by 2.',explanation:'0.6 = 6/10 = 3/5. The simplified key unlocks the gate.',interaction:{kind:'fraction-empire',mode:'decimal-gate',objective:'Simplify the decimal crystal',decimal:0.6}},{prompt:'Win the drawbridge duel. Which banner carries the larger value?',options:['2/3','0.6','Equal','Cannot tell'],answer:0,hint:'2/3 is about 0.67, while 0.6 is exactly 0.60.',explanation:'2/3 is approximately 0.67, which is greater than 0.6. Its banner wins the duel.',interaction:{kind:'fraction-empire',mode:'duel',objective:'Raise the banner with the greater value'}}],
3:[{prompt:'Disarm the equation lock and open the vault!',options:['10','12','26','133'],answer:1,hint:'Undo +7 by subtracting 7 from both sides.',explanation:'Subtracting 7 from both sides keeps the equation balanced: x + 7 − 7 = 19 − 7, so x = 12.',interaction:{kind:'equation-lock',solution:12,steps:[{equation:'x + 7 = 19',choices:['− 7','+ 7','÷ 7'],correct:'− 7',result:'x = 12'}]}},{prompt:'Restore balance and reveal x.',options:['8','9','24','30'],answer:1,hint:'Divide both sides by 3.',explanation:'Dividing both sides by 3 gives 3x ÷ 3 = 27 ÷ 3, so x = 9.',interaction:{kind:'equation-lock',solution:9,steps:[{equation:'3x = 27',choices:['÷ 3','− 3','× 3'],correct:'÷ 3',result:'x = 9'}]}},{prompt:'Crack the two-stage equation lock.',options:['3','6','8','16'],answer:2,hint:'First add 5 to both sides, then divide both sides by 2.',explanation:'Add 5 to get 2x = 16, then divide both sides by 2 to get x = 8.',interaction:{kind:'equation-lock',solution:8,steps:[{equation:'2x − 5 = 11',choices:['+ 5','− 5','÷ 2'],correct:'+ 5',result:'2x = 16'},{equation:'2x = 16',choices:['÷ 2','× 2','− 2'],correct:'÷ 2',result:'x = 8'}]}}],
4:[{prompt:'Aim at the supplement of 68°.',options:['22°','68°','112°','292°'],answer:2,hint:'Supplementary angles total 180°. Calculate 180° − 68°.',explanation:'Supplementary angles form a straight line and total 180°. Therefore 180° − 68° = 112°.',interaction:{kind:'angle-sniper',target:112,start:68}},{prompt:'Target the angle vertically opposite to 47°.',options:['43°','47°','133°','313°'],answer:1,hint:'Vertically opposite angles are equal.',explanation:'Vertically opposite angles are always equal, so the target angle is 47°.',interaction:{kind:'angle-sniper',target:47,start:90}},{prompt:'Lock the scope onto a right angle.',options:['45°','90°','180°','360°'],answer:1,hint:'Think of a square corner.',explanation:'A right angle is exactly 90°.',interaction:{kind:'angle-sniper',target:90,start:45}}],
5:[{prompt:'A triangle has angles 55° and 65°. What is its third angle?',options:['50°','60°','70°','120°'],answer:1,hint:'The three angles of a triangle add to 180°. Calculate 180° − 55° − 65°.',explanation:'The angles of a triangle total 180°. Therefore 180° − 55° − 65° = 60°.',interaction:{kind:'triangle-arena',mode:'angle',target:60,start:45,fixedAngles:[55,65]}},{prompt:'A triangle has side lengths 5 cm, 5 cm and 8 cm. What type of triangle is it?',options:['Scalene','Isosceles','Equilateral','Right'],answer:1,hint:'Compare the three side lengths. A triangle with two equal sides has a special name.',explanation:'Two sides have the same length: 5 cm and 5 cm. Therefore it is an isosceles triangle.',interaction:{kind:'triangle-arena',mode:'classify',target:'Isosceles',sides:[5,5,8]}},{prompt:'Which statement correctly describes the exterior-angle property of a triangle?',options:['It equals one opposite interior angle','It equals the sum of the two opposite interior angles','It is always 90°','It is half the adjacent interior angle'],answer:1,hint:'An exterior angle is equal to the total of the two interior angles that are not next to it.',explanation:'An exterior angle of a triangle equals the sum of its two opposite interior angles.',interaction:{kind:'triangle-arena',mode:'property',target:'It equals the sum of the two opposite interior angles'}}],
6:[{prompt:'Water and nectar are mixed in the ratio 3:2. If water is 12 cups, how many cups of nectar are needed?',options:['6','8','10','18'],answer:1,hint:'Multiply 3 by 4 to get 12. Multiply 2 by the same number.',explanation:'3:2 becomes 12:8 when both parts are multiplied by 4. So 8 cups of nectar are needed.',interaction:{kind:'bubble-shooter',palette:'#56d6ff'}},{prompt:'Which ratio is 18:24 written in its simplest form?',options:['2:3','3:4','6:8','9:12'],answer:1,hint:'Divide both terms by their greatest common factor, 6.',explanation:'18 ÷ 6 = 3 and 24 ÷ 6 = 4, so the simplest ratio is 3:4.',interaction:{kind:'bubble-shooter',palette:'#a978ff'}},{prompt:'Five books cost ₹200. What is the cost of one book?',options:['₹20','₹40','₹50','₹100'],answer:1,hint:'Divide the total cost by the number of books.',explanation:'₹200 ÷ 5 = ₹40, so one book costs ₹40.',interaction:{kind:'bubble-shooter',palette:'#ff8ab3'}},{prompt:'Red and blue beads are in the ratio 4:7. If there are 20 red beads, how many blue beads are there?',options:['28','32','35','40'],answer:2,hint:'The red part changed from 4 to 20 by ×5. Scale the blue part by ×5 too.',explanation:'4:7 becomes 20:35 after multiplying both parts by 5. There are 35 blue beads.',interaction:{kind:'bubble-shooter',palette:'#ffb45e'}},{prompt:'Flour and sugar are mixed in the ratio 5:2. If 15 cups of flour are used, how many cups of sugar are needed?',options:['5','6','8','10'],answer:1,hint:'The flour part changed from 5 to 15 by ×3. Multiply the sugar part by 3.',explanation:'5:2 becomes 15:6 after multiplying both parts by 3. So 6 cups of sugar are needed.',interaction:{kind:'bubble-shooter',palette:'#70e3a5'}}],
7:[{prompt:'The chart records 4 clues on Monday, 7 on Tuesday and 5 on Wednesday. Which day has the most clues?',options:['Monday','Tuesday','Wednesday','All are equal'],answer:1,hint:'Look for the tallest bar or greatest value.',explanation:'Tuesday has 7 clues, which is greater than Monday’s 4 and Wednesday’s 5.',interaction:{kind:'data-detective',display:'bars',values:[4,7,5],labels:['Monday','Tuesday','Wednesday']}},{prompt:'Three suspects have evidence scores 4, 6 and 8. What is the mean score?',options:['4','6','8','18'],answer:1,hint:'Add the three scores, then divide by 3.',explanation:'(4 + 6 + 8) ÷ 3 = 18 ÷ 3 = 6.',interaction:{kind:'data-detective',display:'mean',values:[4,6,8]}},{prompt:'The witness codes are 2, 3, 3, 5 and 7. What is the mode?',options:['2','3','5','7'],answer:1,hint:'The mode is the value that appears most often.',explanation:'The number 3 appears twice while every other number appears once, so the mode is 3.',interaction:{kind:'data-detective',display:'frequency',values:[2,3,3,5,7]}},{prompt:'The ordered case numbers are 3, 5, 7, 9 and 11. What is the median?',options:['5','7','8','9'],answer:1,hint:'The median is the middle value in an ordered list.',explanation:'There are five ordered values, and the middle value is 7.',interaction:{kind:'data-detective',display:'median',values:[3,5,7,9,11]}},{prompt:'Evidence measurements are 12, 7, 15 and 10. What is their range?',options:['5','7','8','15'],answer:2,hint:'Range = greatest value − smallest value.',explanation:'The greatest value is 15 and the smallest is 7, so the range is 15 − 7 = 8.',interaction:{kind:'data-detective',display:'range',values:[12,7,15,10]}}],
8:[{prompt:'All three sides of one triangle equal the three sides of another triangle. Which rule is this?',options:['ASA','RHS','SSS','SAS'],answer:2,hint:'Side–Side–Side uses three equal sides.',explanation:'Three equal corresponding sides use the SSS rule.',interaction:{kind:'congruence-card',evidence:'SSS',sideLabels:['3 cm','4 cm','5 cm']}},{prompt:'Two sides and the angle between them are equal in both triangles. Which rule is this?',options:['SSS','SAS','ASA','RHS'],answer:1,hint:'Side–Angle–Side has the angle between two sides.',explanation:'Two sides and the angle between them use the SAS rule.',interaction:{kind:'congruence-card',evidence:'SAS'}},{prompt:'Two right triangles have the same hypotenuse and one same side. Which rule is this?',options:['RHS','ASA','SAS','SSS'],answer:0,hint:'RHS means Right angle–Hypotenuse–Side.',explanation:'Right triangles with equal hypotenuse and one equal side use RHS.',interaction:{kind:'congruence-card',evidence:'RHS'}},{prompt:'Two angles and the side between them are equal in both triangles. Which rule is this?',options:['ASA','SSS','RHS','SAS'],answer:0,hint:'Angle–Side–Angle has the side between two angles.',explanation:'Two angles and the side between them use the ASA rule.',interaction:{kind:'congruence-card',evidence:'ASA'}},{prompt:'Two triangles have equal angles but different side lengths. Are they congruent?',options:['Yes, by ASA','Yes, by SSS','No, they are only the same shape','Yes, if one angle is 90°'],answer:2,hint:'Congruent triangles must have the same shape and the same size.',explanation:'The triangles have the same shape but different sizes, so they are not congruent.',interaction:{kind:'congruence-card',evidence:'AAA'}}],
9:[{prompt:'Can rods of length 3 cm, 4 cm and 8 cm make a triangle?',options:['Yes','No','Only a right triangle','Only an isosceles triangle'],answer:1,hint:'Add the two shorter sides. Their total must be greater than the longest side.',explanation:'3 + 4 = 7, which is less than 8. The rods cannot close to form a triangle.',interaction:{kind:'construction-lab',mode:'beams',sides:[3,4,8]}},{prompt:'Which tool is used to draw an arc?',options:['Protractor','Compass','Set square','Calculator'],answer:1,hint:'Choose the tool with one pointed leg and one pencil leg.',explanation:'A compass is used to draw arcs and circles.',interaction:{kind:'construction-lab',mode:'tool'}},{prompt:'What measurements are needed to construct a triangle using SAS?',options:['Three sides','Two sides and the angle between them','Three angles','Only the area'],answer:1,hint:'SAS means Side–Angle–Side.',explanation:'SAS construction requires two sides and the included angle between them.',interaction:{kind:'construction-lab',mode:'kit'}},{prompt:'Which set of side lengths can form a triangle?',options:['2 cm, 3 cm, 6 cm','4 cm, 4 cm, 7 cm','1 cm, 2 cm, 4 cm','3 cm, 3 cm, 7 cm'],answer:1,hint:'For each set, add the two shorter sides and compare with the longest side.',explanation:'For 4, 4 and 7, the two shorter sides total 8, which is greater than 7.',interaction:{kind:'construction-lab',mode:'lengths'}},{prompt:'Only the three angles of a triangle are given. Can they make one unique triangle?',options:['Yes, always','No, the size is not fixed','Yes, only for right triangles','Yes, only for equal angles'],answer:1,hint:'The same angles can make small and large triangles.',explanation:'Three angles fix the shape but not the size, so they do not make one unique triangle.',interaction:{kind:'construction-lab',mode:'unique'}}],
10:[{prompt:'Combine the like terms: 5x + 3x.',options:['8','8x','15x','8x²'],answer:1,hint:'Add the coefficients 5 and 3. Keep the variable x.',explanation:'5x and 3x are like terms. Adding their coefficients gives 8x.',interaction:{kind:'expression-factory',mode:'combine',tokens:['5x','+','3x']}},{prompt:'How many terms are in 3x + 2y − 7?',options:['2','3','4','7'],answer:1,hint:'Terms are separated by plus or minus signs.',explanation:'The terms are 3x, 2y and −7. There are 3 terms.',interaction:{kind:'expression-factory',mode:'count',tokens:['3x','2y','−7']}},{prompt:'Find the value of 2a + 5 when a = 4.',options:['8','11','13','18'],answer:2,hint:'Replace a with 4, then calculate 2 × 4 + 5.',explanation:'2(4) + 5 = 8 + 5 = 13.',interaction:{kind:'expression-factory',mode:'substitute',tokens:['2','×','4','+','5']}},{prompt:'Which term is like 7x?',options:['7y','3x','x²','3'],answer:1,hint:'Like terms have the same variable raised to the same power.',explanation:'3x is like 7x because both terms contain x to the first power.',interaction:{kind:'expression-factory',mode:'like',tokens:['7x','?']}},{prompt:'Simplify 4p + 2 − p + 5.',options:['3p + 7','5p + 7','3p + 3','4p + 6'],answer:0,hint:'Combine 4p − p, then combine 2 + 5.',explanation:'4p − p = 3p and 2 + 5 = 7, so the result is 3p + 7.',interaction:{kind:'expression-factory',mode:'simplify',tokens:['4p','+2','−p','+5']}}],
11:[{prompt:'Power the tower: 2⁵ = ?',options:['10','16','25','32'],answer:3,hint:'Multiply five 2s.',explanation:'2⁵ means 2 × 2 × 2 × 2 × 2 = 32. The tower reaches full power.',interaction:{kind:'exponent-tower',base:'2',exponent:'5',chargeLabel:'2 × 2 × 2 × 2 × 2'}},{prompt:'3² × 3³ = ?',options:['3⁵','9⁵','3⁶','6⁵'],answer:0,hint:'Same base: add exponents.',explanation:'When powers have the same base, add the exponents: 3² × 3³ = 3⁵.',interaction:{kind:'exponent-tower',base:'3',exponent:'2 + 3',chargeLabel:'same base → add powers'}},{prompt:'10⁰ = ?',options:['0','1','10','100'],answer:1,hint:'Any nonzero number to power zero is 1.',explanation:'Any nonzero number raised to the power 0 equals 1, so 10⁰ = 1.',interaction:{kind:'exponent-tower',base:'10',exponent:'0',chargeLabel:'zero power shield'}}],
12:[{prompt:'Which shape has exactly one pair of parallel sides?',options:['Square','Rectangle','Trapezium','Rhombus'],answer:2,hint:'A trapezium has one pair of parallel sides.',explanation:'A trapezium has exactly one pair of parallel sides, so the city bridge permit is approved.',interaction:{kind:'quadrilateral-city',district:'bridge',clue:'Look for one pair of parallel sides'}},{prompt:'All angles of a rectangle are…',options:['45°','60°','90°','120°'],answer:2,hint:'A rectangle has four right angles.',explanation:'Every angle of a rectangle is 90°, so the tower corners lock safely.',interaction:{kind:'quadrilateral-city',district:'tower',clue:'Look for the angle in each rectangle corner'}},{prompt:'A square is also a…',options:['Rhombus','Triangle','Pentagon','Circle'],answer:0,hint:'A rhombus has four equal sides.',explanation:'A square has four equal sides, so it is also a rhombus.',interaction:{kind:'quadrilateral-city',district:'permit',clue:'Look for another name family with four equal sides'}},{prompt:'Which quadrilateral has four equal sides?',options:['Rectangle','Rhombus','Trapezium','Circle'],answer:1,hint:'A rhombus has all four sides equal.',explanation:'A rhombus is a quadrilateral with all four sides equal.',interaction:{kind:'quadrilateral-city',district:'permit',clue:'Look for the shape with all four sides equal'}}],
13:[{prompt:'Fence a 12 m by 7 m farm. Perimeter?',options:['19 m','38 m','84 m','168 m'],answer:1,hint:'Perimeter = 2 × (length + width).',explanation:'The fence must go around all sides: 2 × (12 + 7) = 38 m.',interaction:{kind:'farm-builder',mode:'perimeter',length:12,breadth:7,clue:'Build fence around all four sides'}},{prompt:'Area of 9 m by 6 m?',options:['15 m²','30 m²','54 m²','90 m²'],answer:2,hint:'Area = length × breadth.',explanation:'The field area is 9 × 6 = 54 m².',interaction:{kind:'farm-builder',mode:'area',length:9,breadth:6,clue:'Plant crops inside the rectangle'}},{prompt:'Square area is 64 m². Side?',options:['4 m','8 m','16 m','32 m'],answer:1,hint:'Find the number that multiplied by itself gives 64.',explanation:'8 × 8 = 64, so the side of the square farm is 8 m.',interaction:{kind:'farm-builder',mode:'side',area:64,clue:'Find one side of the square field'}}],
14:[{prompt:'Power the habitat core. How many vertices anchor a cube?',options:['4','6','8','12'],answer:2,hint:'Vertices are corner points. Scan all corners of the cube.',explanation:'A cube has 8 vertices. The eight corner anchors lock the habitat module into place.',interaction:{kind:'space-colony',mode:'vertices',module:'cube',objective:'Charge all corner anchors'}},{prompt:'Seal the oxygen tank. How many curved surfaces does a cylinder have?',options:['0','1','2','3'],answer:1,hint:'Ignore the two flat circular ends and inspect the wrap-around surface.',explanation:'A cylinder has one curved surface wrapping around its two flat circular faces.',interaction:{kind:'space-colony',mode:'surface',module:'cylinder',objective:'Calibrate the curved hull'}},{prompt:'Choose the cargo blueprint that can fold into a cube habitat.',options:['Six joined squares','Four triangles','One circle','Two rectangles'],answer:0,hint:'A cube is built from six square faces joined along their edges.',explanation:'A cube net uses six joined squares. The blueprint folds into the colony habitat.',interaction:{kind:'space-colony',mode:'net',module:'cube-net',objective:'Deploy a valid habitat net'}}],
15:[{prompt:'Tune the hexagon core. How many times does it match itself in one full turn?',options:['2','3','6','12'],answer:2,hint:'A regular hexagon matches after every 60-degree turn.',explanation:'A regular hexagon matches itself 6 times during a full 360-degree rotation.',interaction:{kind:'mirror-quest',mode:'rotation',shape:'hexagon',objective:'Stabilise one full rotation'}},{prompt:'Arm every symmetry laser on the square shield.',options:['2','3','4','8'],answer:2,hint:'Count the vertical, horizontal and two diagonal mirror lines.',explanation:'A square has 4 lines of symmetry: two midlines and two diagonals.',interaction:{kind:'mirror-quest',mode:'axes',shape:'square',objective:'Activate all mirror axes'}},{prompt:'Send the scout through the mirror portal. What changes?',options:['Size','Area','Orientation','Side lengths'],answer:2,hint:'The reflected scout faces the opposite way but keeps its measurements.',explanation:'Reflection reverses orientation while preserving size, area and side lengths.',interaction:{kind:'mirror-quest',mode:'reflection',shape:'arrow',objective:'Calibrate the reflection portal'}}]
};
