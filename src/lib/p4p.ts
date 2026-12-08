/* The Pound for Pound list (v19, justifications expanded v20): an
   editorial all-time top 50, written and argued by hand. It is NOT
   the GOAT Index. The GOAT Index ranks the roster by formula, with
   sliders the reader can move; this page is the argued list, one
   ranking, no sliders, weighing resume, dominance, longevity,
   titles across divisions, quality of opposition and era context.
   The order and the notes are editorial content. The records,
   career spans and Overall ratings shown beside each name are read
   from the dataset and the existing derived ratings, exactly as
   everywhere else in the atlas; nothing here feeds back into a
   formula.

   The divisions line is editorial too: the dataset records one
   home division per fighter, but a pound for pound argument is
   about the weights a man conquered, so each entry names the
   divisions where he won world titles or held championship class
   form. */

export interface P4pEntry {
  /* Dataset name, exact. The component resolves the fighter and
     his derived ratings by this name. */
  name: string;
  /* Divisions where he won world titles or campaigned at
     championship level, lightest to heaviest. */
  divisions: string;
  /* The case for the ranking, four to six lines each: the biggest
     wins, the titles and reigns, what made him special, and why he
     sits at this slot rather than the one above or below. */
  note: string;
}

export const P4P_LIST: P4pEntry[] = [
  {
    name: "Sugar Ray Robinson",
    divisions: "Welterweight, Middleweight",
    note: "Won the welterweight title in 1946 and the middleweight title five times, and when he took the middleweight crown from Jake LaMotta in 1951 his record stood at 128 wins against one defeat, a loss he avenged five times over. He beat Kid Gavilan, Carmen Basilio, Gene Fullmer and Rocky Graziano, and nearly added the light heavyweight title in 1952, stopped only by the heat against Joey Maxim. No fighter since has matched the blend of speed, power, footwork and durability, which is why every pound for pound list is still measured against him.",
  },
  {
    name: "Harry Greb",
    divisions: "Middleweight, Light Heavyweight",
    note: "The Pittsburgh Windmill fought close to 300 times in the no-decision era, and the record books capture only part of it because so many results were newspaper verdicts. He remains the only man ever to beat Gene Tunney, took the middleweight title in 1923, and spent years giving away weight to beat leading light heavyweights and heavyweights, much of it while blind in one eye. He sits second only because so little film survives to test the legend, while Robinson's peak is there on film for everyone to judge.",
  },
  {
    name: "Muhammad Ali",
    divisions: "Heavyweight",
    note: "Three-time heavyweight champion, and the only heavyweight whose resume deepens across two separate eras: Sonny Liston and Floyd Patterson in the 1960s, then Joe Frazier, George Foreman and Ken Norton in the far tougher 1970s. He won the Rumble in the Jungle as the underdog and the Thrilla in Manila on will alone, and no heavyweight in history faced a deeper list of opponents. Only the three and a half year exile costs him: the fastest version of Ali never got its full run, which is the one argument keeping him third.",
  },
  {
    name: "Henry Armstrong",
    divisions: "Featherweight, Lightweight, Welterweight",
    note: "In 1938 Armstrong held the featherweight, lightweight and welterweight titles at the same time, three of the original eight divisions at once, a feat nobody has repeated in nearly ninety years. He then defended the welterweight title 19 times in about two years, fighting every few weeks behind a swarming pressure style that never let an opponent rest. He ranks below the top three only because his reign burned short and bright, and because Fritzie Zivic and the bigger men had worn him down by the time he was 28.",
  },
  {
    name: "Joe Louis",
    divisions: "Heavyweight",
    note: "Heavyweight champion for nearly twelve years with 25 title defenses, both still records for the division, and 22 of those defenses ended by knockout. The one-round demolition of Max Schmeling in 1938 carried a whole nation's hopes with it, and his short, precise combinations set the technical template for the modern heavyweight. He beat five fellow Hall of Fame heavyweights across two decades. What keeps him at five is the era itself: the Bum of the Month stretch was softer opposition than Ali or Robinson faced in their primes.",
  },
  {
    name: "Willie Pep",
    divisions: "Featherweight",
    note: "Won 229 fights, a total no champion on this list approaches, and held the featherweight title twice through the 1940s. His footwork, feints and sense of distance made him almost impossible to hit clean, and legend says he once won a round against Jackie Graves without throwing a punch. His four-fight series with Sandy Saddler ended two wins apiece and defines the era. He ranks sixth because the featherweights of his day, Saddler aside, were a thinner field than the welterweights and middleweights the men above him had to beat.",
  },
  {
    name: "Benny Leonard",
    divisions: "Lightweight",
    note: "Lightweight champion from 1917, and he retired in 1925 still unbeaten as champion, the first great ring scientist. Leonard controlled distance, countered off the slip and talked opponents into mistakes, beating Freddie Welsh for the title and defending against the best lightweights of a deep era, Lew Tendler among them, before enormous crowds. He ranks seventh because that opposition, while strong, was a level below the fields Robinson and Armstrong waded through, and because his 1930s comeback added little beyond one final loss to Jimmy McLarnin.",
  },
  {
    name: "Roberto Duran",
    divisions: "Lightweight, Welterweight, Super Welterweight, Middleweight",
    note: "The outstanding lightweight of his era, champion from 1972 to 1979 with twelve defenses, eleven by knockout, after taking the title from Ken Buchanan. He then beat Sugar Ray Leonard in Montreal in 1980 to take the welterweight title, won the super welterweight crown from Davey Moore, and at 37 outfought Iran Barkley for a middleweight title. Hands of Stone across four divisions and three decades. The No Mas surrender and the one-punch loss to Hearns are the blemishes that keep him at eight rather than higher.",
  },
  {
    name: "Ezzard Charles",
    divisions: "Light Heavyweight, Heavyweight",
    note: "Beat Archie Moore three times, Charley Burley twice and Jimmy Bivins before he ever fought for a title, because the champions at his own weight would not risk him. Passed over at light heavyweight, he simply went up and took the heavyweight championship in 1949, then beat the returning Joe Louis in his biggest defense. Past his best, he still gave Rocky Marciano two of the hardest fights of Marciano's career. Arguably the deepest resume on this entire list; only the lack of one signature reign keeps him ninth.",
  },
  {
    name: "Manny Pacquiao",
    divisions: "Flyweight through Super Welterweight, eight divisions",
    note: "The only eight-division world champion in history, from flyweight in 1998 to welterweight titles more than a decade later, and a professional for 26 years. He beat Marco Antonio Barrera, Erik Morales and Juan Manuel Marquez in their primes, stopped Oscar De La Hoya and Miguel Cotto, and at 40 took Keith Thurman's belt to become the oldest welterweight champion ever. The knockout loss to Marquez and the defeat to Mayweather mark the ceiling, but nobody else climbed as far up the scales while staying elite, which is exactly what pound for pound means.",
  },
  {
    name: "Floyd Mayweather Jr.",
    divisions: "Super Featherweight, Lightweight, Super Lightweight, Welterweight, Super Welterweight",
    note: "Retired at 50-0 with world titles in five divisions and wins over Manny Pacquiao, Oscar De La Hoya, Canelo Alvarez, Shane Mosley and Juan Manuel Marquez. He was the most accurate defensive fighter of the modern era, hit rarely and hurt almost never, and he made elite punchers look clumsy for twenty years. He sits just outside the top ten because too many of the biggest names arrived slightly past their best, and because he rarely chased the fights that carried real risk.",
  },
  {
    name: "Sugar Ray Leonard",
    divisions: "Welterweight, Super Welterweight, Middleweight, Super Middleweight, Light Heavyweight",
    note: "Beat the other three kings of his era, Roberto Duran, Thomas Hearns and Marvin Hagler, plus Wilfred Benitez, and won titles in five divisions while fighting only forty times. He unified the welterweight title by stopping Hearns in the fourteenth round in 1981, and the 1987 win over Hagler, taken after one fight in five years, is the boldest gamble a fighter ever cashed. His peak brilliance rivals anyone's; the short career and the long layoffs are why the deeper resumes of the top ten stay ahead of him.",
  },
  {
    name: "Archie Moore",
    divisions: "Light Heavyweight",
    note: "The Old Mongoose won 185 fights and a record 132 by knockout, more stoppages than any fighter in history, and he did not win the light heavyweight title until he was in his late thirties. He then held it for most of a decade, beating Joey Maxim, Harold Johnson and Yvon Durelle, and still challenged Rocky Marciano and a young Cassius Clay for the heavyweight title. Longevity, craft and sheer volume put him here; three losses to Ezzard Charles mark the one man he could never solve.",
  },
  {
    name: "Carlos Monzon",
    divisions: "Middleweight",
    note: "Middleweight champion for seven years with 14 defenses, and unbeaten across the final thirteen years of his career. He took the title from Nino Benvenuti in Rome, then beat Jose Napoles, Emile Griffith and Rodrigo Valdez with a cold, methodical pressure that broke men down piece by piece, tall for the division and almost impossible to discourage. Monzon sits at fourteen because his whole reign happened at one weight, and because his division, while solid, never gave him a rival of Hagler's or Robinson's caliber to define it against.",
  },
  {
    name: "Marvin Hagler",
    divisions: "Middleweight",
    note: "Undisputed middleweight champion for seven years with 12 defenses, eleven of them by knockout, after waiting years for the title shot the champions owed him. The three-round war with Thomas Hearns in 1985 remains the greatest short fight ever filmed, and he also beat Roberto Duran, John Mugabi and Tony Sibson in a reign of pure attrition from either stance. He ranks just behind Monzon on a coin flip of resumes, and the disputed Leonard verdict that ended his career is the only soft mark on the whole record.",
  },
  {
    name: "Pernell Whitaker",
    divisions: "Lightweight, Super Lightweight, Welterweight, Super Welterweight",
    note: "Titles in four divisions, from lightweight to super welterweight, and a defensive mastery that made elite punchers swing at air for a decade. He unified the lightweight title, took welterweight honors from Buddy McGirt, and the 1993 draw with Julio Cesar Chavez is still called one of the worst verdicts ever, because nearly everyone ringside had Whitaker winning clearly. Sweet Pea ranks sixteenth because his punching power never matched his skill, and because troubles outside the ring shortened what should have been a longer reign at the top.",
  },
  {
    name: "Julio Cesar Chavez",
    divisions: "Super Featherweight, Lightweight, Super Lightweight",
    note: "Started his career with 87 wins and no defeats, won titles in three divisions and defended them 27 times, more than any fighter of his era. The last-round stoppage of Meldrick Taylor in 1990, with two seconds left on the clock, is the signature moment of Mexico's greatest champion, and he also beat Edwin Rosario, Roger Mayweather and Hector Camacho with the finest body attack of his generation. He sits at seventeen because the Whitaker draw flattered him and the late years, against De La Hoya and Tszyu, showed the mileage; in his prime, nobody broke a man down better.",
  },
  {
    name: "Thomas Hearns",
    divisions: "Welterweight through Light Heavyweight, five divisions",
    note: "The first fighter in history to win world titles in five divisions, built around a right hand that knocked Roberto Duran and Pipino Cuevas cold and a jab few welterweights could get past. He also beat Wilfred Benitez and Virgil Hill, and took a piece of the light heavyweight title twice, thirteen years apart. His classics in defeat, against Leonard in 1981 and Hagler in 1985, burnish the record rather than stain it. A fragile chin in the very biggest fights is the only thing between Hearns and the top fifteen.",
  },
  {
    name: "Rocky Marciano",
    divisions: "Heavyweight",
    note: "The only heavyweight champion to retire unbeaten, 49-0 with 43 knockouts, and he beat Joe Louis, Jersey Joe Walcott and Ezzard Charles to get there. Marciano was crude by the standards of this list, but his stamina, chin and two-handed power simply walked through whatever came back at him, and no opponent ever outworked him. He ranks nineteenth because his era was the weakest heavyweight field on this page and his reign lasted barely three years; perfection, though, is perfection, and nobody else here kept it to the end.",
  },
  {
    name: "Roy Jones Jr.",
    divisions: "Middleweight, Super Middleweight, Light Heavyweight, Heavyweight",
    note: "At his 1990s peak the most gifted athlete the sport has produced, a middleweight champion who collected titles at super middleweight and light heavyweight, then jumped to heavyweight in 2003 and took John Ruiz's title. He beat Bernard Hopkins and James Toney, two fellow members of this list, without either man winning a round that mattered. He sits at twenty because the light heavyweight field he ruled was thin, and because he stayed a decade too long, collecting late losses that the men above him never gave anyone the chance to inflict.",
  },
  {
    name: "Bernard Hopkins",
    divisions: "Middleweight, Light Heavyweight",
    note: "Middleweight champion for a decade with 20 defenses, a divisional record, after taking the title at an age when most fighters are already finished. He dismantled Felix Trinidad and Oscar De La Hoya, then moved up and won light heavyweight titles into his late forties, beating Antonio Tarver and Jean Pascal when he was supposed to be a museum piece. Hopkins ranks twenty-first because his style won ugly and his middleweight division was short on great rivals; as an exercise in craft, discipline and longevity, almost nobody here matches him.",
  },
  {
    name: "Alexis Arguello",
    divisions: "Featherweight, Super Featherweight, Lightweight",
    note: "Three-division champion, at featherweight, super featherweight and lightweight, with 62 knockouts and the most textbook power punching of his generation. The Explosive Thin Man beat Ruben Olivares, Bobby Chacon, Bazooka Limon and Ray Mancini, defending at the top for a full decade. His two wars with Aaron Pryor in 1982 and 1983 are among the finest fights ever filmed, and losing them at a fourth weight, against a whirlwind at his peak, is what keeps Arguello at twenty-two rather than inside the top twenty.",
  },
  {
    name: "Eder Jofre",
    divisions: "Bantamweight, Featherweight",
    note: "Brazil's Golden Bantam finished 72-2-4 and remains the standard for the bantamweight division: champion across two reigns in the 1960s, then, after three years in retirement, a featherweight champion at 37. Only Fighting Harada ever beat him, twice, both times in Tokyo and both times arguable on foreign soil. Jofre combined a complete technical game with genuine knockout power and barely a wasted motion in fifteen rounds. He ranks twenty-third because his division kept him from the famous names, not because the men above him were clearly better fighters.",
  },
  {
    name: "Salvador Sanchez",
    divisions: "Featherweight",
    note: "Featherweight champion at 21, with nine defenses in barely two years before a car crash killed him at 23. He destroyed Wilfredo Gomez, the unbeaten puncher who moved up to take his title, outlasted Danny Lopez twice and beat a young Azumah Nelson in his final fight, all with a counterpuncher's calm that belonged to a veteran of thirty. Sanchez ranks twenty-fourth partly on evidence and partly on the ceiling nobody ever saw; no fighter this high on the list did so much with so short a career.",
  },
  {
    name: "Mickey Walker",
    divisions: "Welterweight, Middleweight",
    note: "The Toy Bulldog won world titles at welterweight and middleweight, then spent years fighting leading light heavyweights and heavyweights while standing 5 foot 7 and giving away a stone or more. He beat Tiger Flowers for the middleweight crown, held heavyweight contender Jack Sharkey to a draw and stayed at championship level for seventeen years. Walker is the pound for pound idea in its purest form, a small man beating big ones, and he ranks twenty-fifth because the newspaper-decision era makes parts of his record hard to weigh exactly.",
  },
  {
    name: "Barney Ross",
    divisions: "Lightweight, Super Lightweight, Welterweight",
    note: "Three-division champion, at lightweight, super lightweight and welterweight, who won his trilogies against Tony Canzoneri and Jimmy McLarnin, the two best fighters of his size in his era. He was never knocked out in 79 fights, and he ended his career holding off the bigger Henry Armstrong through fifteen rounds on heart alone, with a broken hand. Ross then won the Silver Star as a Marine at Guadalcanal. He sits at twenty-sixth because his punching power was modest and his reigns were shorter than those of the men above him.",
  },
  {
    name: "Gene Tunney",
    divisions: "Light Heavyweight, Heavyweight",
    note: "Beat Jack Dempsey twice, including the famous Long Count fight of 1927 before more than a hundred thousand people in Chicago, and lost only once in 67 fights, to Harry Greb, a defeat he avenged in their rematches. Tunney was the thinking heavyweight, a counterpuncher with footwork decades ahead of his division, and he retired as champion without ever being knocked down at the weight. He ranks twenty-seventh because his heavyweight reign was brief and his era's color line kept some contenders away from him; as a pure boxer, few heavyweights have ever been better.",
  },
  {
    name: "Jack Dempsey",
    divisions: "Heavyweight",
    note: "The Manassa Mauler held the heavyweight title from 1919 to 1926 and made boxing a mass spectacle, drawing the sport's first million-dollar gates. His destruction of Jess Willard in 1919, seven knockdowns in the first round, remains the benchmark for heavyweight ferocity, and he beat Georges Carpentier, Luis Firpo and Jack Sharkey in title fights that stopped the nation's traffic. Dempsey ranks twenty-eighth because he defended rarely, sat out three years at his peak and never faced Harry Wills; the puncher was real, the reign was thin.",
  },
  {
    name: "Joe Frazier",
    divisions: "Heavyweight",
    note: "Won the Fight of the Century in 1971, handing Muhammad Ali his first defeat after fifteen rounds of relentless pressure, then pushed Ali through two more wars, the last of them the Thrilla in Manila. Before Ali, Smokin' Joe had unified the heavyweight title by stopping Jimmy Ellis and beaten Jerry Quarry and Oscar Bonavena behind the finest left hook the division has produced. He ranks twenty-ninth because his peak was short and the two Foreman defeats were total; at his best, though, no pressure fighter in history was harder to live with.",
  },
  {
    name: "George Foreman",
    divisions: "Heavyweight",
    note: "Stopped Joe Frazier and Ken Norton in two rounds each as a young champion, knocking both men off their feet again and again, then lost the title to Ali in Zaire and had retired within three years. Twenty years later he knocked out Michael Moorer at 45 to regain the heavyweight title, the oldest champion in the sport's history, with 68 knockouts among his 76 wins. Foreman sits at thirtieth because his first reign lasted only two defenses and his second was carefully matched; for raw, two-era punching power, he stands alone.",
  },
  {
    name: "Larry Holmes",
    divisions: "Heavyweight",
    note: "Heavyweight champion for seven years with 20 defenses, second only to Joe Louis, built on the finest jab the division has ever seen. He beat Ken Norton in a fifteen-round classic to take the title, then Earnie Shavers, Gerry Cooney and a faded Ali, and he was still beating ranked contenders, Ray Mercer among them, in his forties. Holmes ranks thirty-first because he spent his whole reign in Ali's shadow and never got the defining rival his talent deserved; the Easton Assassin's misfortune was timing, not ability.",
  },
  {
    name: "Lennox Lewis",
    divisions: "Heavyweight",
    note: "Beat every man he ever faced, avenging both of his defeats in rematches, and retired as the undisputed heavyweight champion. At 6 foot 5 with a genuine jab and a wrecking right hand, he handled Evander Holyfield, Mike Tyson, David Tua and Vitali Klitschko, and stopped nearly every contender of a long era. Lewis sits at thirty-second because two single-punch knockout losses, to Oliver McCall and Hasim Rahman, sit oddly on a resume this complete; for a decade, though, he was the most complete big man in the sport.",
  },
  {
    name: "Evander Holyfield",
    divisions: "Cruiserweight, Heavyweight",
    note: "Undisputed champion at cruiserweight, then undisputed again at heavyweight, and still the only man to win the heavyweight title four times. He beat Mike Tyson twice, Riddick Bowe, George Foreman and Michael Moorer, and fought at championship level across three decades of wars that should have finished him several times over. The Real Deal ranks thirty-third because the losses piled up, ten of them, as he fought on far past his prime; nobody on this list ever answered more hard questions inside the ring.",
  },
  {
    name: "Mike Tyson",
    divisions: "Heavyweight",
    note: "The youngest heavyweight champion in history at 20, and for three years the most feared puncher alive. He unified the three titles by 1988, defended nine times, and destroyed Michael Spinks, an unbeaten fellow champion, in 91 seconds. At his peak the head movement, hand speed and finishing were unlike anything the division had ever seen. Tyson ranks thirty-fourth because the peak was that short: prison, the Douglas upset and the Holyfield defeats mean the second half of his career never approached the first, and greatness here is measured over whole careers.",
  },
  {
    name: "Oscar De La Hoya",
    divisions: "Super Featherweight through Middleweight, six divisions",
    note: "Titles in six divisions, from super featherweight to middleweight, and the biggest American draw of his era, the Golden Boy who carried the business of boxing for a decade. He beat Julio Cesar Chavez twice, Pernell Whitaker, Ike Quartey and Fernando Vargas, and fought everyone available for fifteen years, win or lose. De La Hoya sits at thirty-fifth because he lost most of his very biggest fights, against Trinidad on the cards, Mosley twice, Hopkins, Mayweather and Pacquiao; the willingness to take them all is exactly why he belongs on this list.",
  },
  {
    name: "Juan Manuel Marquez",
    divisions: "Featherweight, Super Featherweight, Lightweight, Super Lightweight, Welterweight",
    note: "Four-division champion who fought Manny Pacquiao four times across eight years and ended the rivalry with one perfect counter right hand in 2012, the knockout of the decade. Dinamita was the finest counterpuncher of his generation, beating Marco Antonio Barrera, Joel Casamayor and Juan Diaz while climbing from featherweight to welterweight. He ranks thirty-sixth because he spent years avoided and under-rewarded, building his record in the shadows of Barrera and Morales; the Pacquiao series alone guarantees his place on any honest list.",
  },
  {
    name: "Erik Morales",
    divisions: "Super Bantamweight, Featherweight, Super Featherweight, Super Lightweight",
    note: "El Terrible won titles in four divisions, the first Mexican fighter ever to do it, and beat Manny Pacquiao clearly in their first meeting in 2005, the last man to outfight Pacquiao at his own game. His three wars with Marco Antonio Barrera are the defining trilogy of the little men in the 2000s, and he also beat Junior Jones, Wayne McCullough and Jesus Chavez. Morales ranks thirty-seventh because the wars cost him: after 2005 the losses came steadily, and Barrera took their series two fights to one.",
  },
  {
    name: "Marco Antonio Barrera",
    divisions: "Super Bantamweight, Featherweight, Super Featherweight",
    note: "Beat Naseem Hamed so thoroughly in 2001, boxing patiently behind the jab, that the Prince was never the same fighter again, and won titles in three divisions across two distinct careers, brawler first and boxer second. The Erik Morales trilogy, which he took two fights to one, plus wins over Kevin McKinney, Johnny Tapia and Rocky Juarez fill out a deep record. Barrera sits at thirty-eighth, a place behind his great rival in some eyes and ahead in others; the Hamed masterclass is the single performance that settles his case.",
  },
  {
    name: "Felix Trinidad",
    divisions: "Welterweight, Super Welterweight, Middleweight",
    note: "Welterweight champion for most of a decade with 15 defenses, and 35 knockouts in 42 wins made Tito the most dangerous finisher of his era. He beat Oscar De La Hoya in their 1999 unification, stopped Fernando Vargas in a classic at super welterweight and destroyed William Joppy to take a middleweight title. Trinidad ranks thirty-ninth because Bernard Hopkins dismantled him in 2001 and the comeback years added little; before that night, his left hook had carried him unbeaten through eight years and three divisions.",
  },
  {
    name: "Canelo Alvarez",
    divisions: "Super Welterweight, Middleweight, Super Middleweight, Light Heavyweight",
    note: "Four-division champion and undisputed at super middleweight, where he collected all four belts in under a year, with Gennady Golovkin beaten across their trilogy, Sergey Kovalev knocked out at light heavyweight and Erislandy Lara and Austin Trout outboxed at super welterweight. He has been the biggest draw of his era for a decade and fought at championship level from the age of 20 into his mid thirties. Canelo sits at fortieth because Mayweather and Bivol beat him clearly and Crawford outboxed him in 2025, and because some scorecards in his favor are still argued about.",
  },
  {
    name: "Terence Crawford",
    divisions: "Lightweight, Super Lightweight, Welterweight, Super Middleweight",
    note: "Retired unbeaten at 42-0, the first man of the four-belt era to become undisputed champion in three divisions. He made Errol Spence, an unbeaten unified welterweight champion, look ordinary in 2023, then climbed to super middleweight in 2025 and outboxed Canelo Alvarez to take his third undisputed crown. Crawford ranks forty-first only because his era offered him fewer great names to beat; against the ones it did offer, he was never once in serious trouble, and he beat most of them from both stances for good measure.",
  },
  {
    name: "Oleksandr Usyk",
    divisions: "Cruiserweight, Heavyweight",
    note: "Undisputed champion at cruiserweight and again at heavyweight, unbeaten in 24 fights, and he won nearly all of it in other men's backyards. He cleaned out a strong cruiserweight division in a single tournament run, then beat Anthony Joshua twice and Tyson Fury twice with footwork and volume that heavyweights are not supposed to sustain for twelve rounds. Usyk ranks forty-second because the body of work is still compact next to the men above him; on a per-fight basis, almost nobody here has beaten better opposition more convincingly.",
  },
  {
    name: "Naoya Inoue",
    divisions: "Light Flyweight, Super Flyweight, Bantamweight, Super Bantamweight",
    note: "The Monster is undisputed champion in two divisions, bantamweight and super bantamweight, with 27 knockouts in 31 wins and barely a competitive round lost along the way. He beat Nonito Donaire twice, the second time inside two rounds, stopped Stephen Fulton in his first fight at super bantamweight and has defended against a steady line of unbeaten challengers. Inoue sits at forty-third because the smallest divisions rarely produce the famous names that build a higher ranking; on skill, power and dominance, he may be the best fighter alive.",
  },
  {
    name: "Andre Ward",
    divisions: "Super Middleweight, Light Heavyweight",
    note: "Retired 32-0 after beating Sergey Kovalev twice at light heavyweight, the second time by stoppage, having already cleaned out super middleweight by winning the Super Six tournament. Carl Froch, Mikkel Kessler and Chad Dawson were all beaten without a scare, and Ward won his fights with the jab, the inside game or his feet, whatever the night required. He ranks forty-fourth because injuries and contract disputes kept him inactive for long stretches, leaving a short resume for a fighter this good; per fight, it is close to flawless.",
  },
  {
    name: "Joe Calzaghe",
    divisions: "Super Middleweight, Light Heavyweight",
    note: "Retired 46-0 with 21 defenses at super middleweight, then stepped up to light heavyweight and beat Bernard Hopkins and Roy Jones in his final year. Jeff Lacy and Mikkel Kessler arrived as unbeaten champions and were taken apart, Lacy in a shutout that remains the signature performance of modern British boxing. Calzaghe sits at forty-fifth because he spent a decade defending at home against a thin division, meeting his two biggest names when they were past their best; the hands, the engine and the chin were never in question.",
  },
  {
    name: "Ricardo Lopez",
    divisions: "Minimumweight, Light Flyweight",
    note: "Finito retired at 51-0-1 with 21 defenses at minimumweight, the most complete little man the sport has produced, and a champion for eleven years without a defeat. He outboxed Rosendo Alvarez in their rematch after their draw, the only blemish on his record, and beat a line of champions while barely losing rounds. Lopez ranks forty-sixth because minimumweight is the sport's shallowest division and he never got the superfight his talent merited; as a technician, with every punch in the book thrown correctly, he may be the purest boxer on this list.",
  },
  {
    name: "Michael Spinks",
    divisions: "Light Heavyweight, Heavyweight",
    note: "Undisputed light heavyweight champion with ten defenses, beating Dwight Muhammad Qawi, Eddie Mustafa Muhammad and Marvin Johnson in a division full of killers. He then moved up in 1985 and beat Larry Holmes to become the first reigning light heavyweight champion to win the heavyweight title, and beat him again in the rematch. Spinks ranks forty-seventh because his career was short at 32 fights and his only defeat, the 91-second loss to Mike Tyson, was total; across two divisions before that night, he lost to nobody.",
  },
  {
    name: "Aaron Pryor",
    divisions: "Super Lightweight",
    note: "The Hawk finished 39-1 with 35 knockouts and a junior welterweight reign of pure pressure, volume and spite. His two wins over Alexis Arguello, in 1982 and 1983, are among the greatest fights ever held at the weight, and he also stopped Antonio Cervantes to take the title and knocked out nearly everyone put in front of him. Pryor sits at forty-eighth because addiction cut his prime to about five years and the biggest names at lightweight and welterweight never had to face him; for those five years, he was close to unbeatable.",
  },
  {
    name: "Wilfredo Gomez",
    divisions: "Super Bantamweight, Featherweight, Super Featherweight",
    note: "Bazooka defended the super bantamweight title 17 times and every single defense ended by knockout, a run no champion at any weight has matched. He stopped Carlos Zarate in 1978, in a meeting of unbeaten punchers, and went on to hold titles in three divisions across fifteen years. Gomez ranks forty-ninth because his biggest step up ended in one night: Salvador Sanchez stopped him in 1981 when he chased the featherweight title. Within his own division, though, no champion has ever been more devastating for longer.",
  },
  {
    name: "Sandy Saddler",
    divisions: "Featherweight, Super Featherweight",
    note: "Beat Willie Pep in three of their four fights, the most famous featherweight series ever fought, and held the featherweight title across two reigns, with 103 knockouts among his 144 wins. Saddler was a tall, spiteful puncher who also won a super featherweight title, and he did it all in barely twelve years as a professional. He closes the list at fifty because his roughhouse style, and the notorious fourth Pep fight in particular, divide opinion to this day; on results against the sixth-ranked fighter of all time, his case makes itself.",
  },
];
