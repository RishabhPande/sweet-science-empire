/* The Pound for Pound list (v19): an editorial all-time top 50,
   written and argued by hand. It is NOT the GOAT Index. The GOAT
   Index ranks the roster by formula, with sliders the reader can
   move; this page is the argued list, one ranking, no sliders,
   weighing resume, dominance, longevity, titles across divisions,
   quality of opposition and era context. The order and the notes
   are editorial content. The records, career spans and Overall
   ratings shown beside each name are read from the dataset and
   the existing derived ratings, exactly as everywhere else in the
   atlas; nothing here feeds back into a formula.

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
  /* The one or two line case for the ranking. */
  note: string;
}

export const P4P_LIST: P4pEntry[] = [
  {
    name: "Sugar Ray Robinson",
    divisions: "Welterweight, Middleweight",
    note: "Won the welterweight title in 1946 and the middleweight title five times, and when he took the middleweight crown in 1951 his record stood at 128 wins against a single defeat. He beat LaMotta, Gavilan, Basilio, Fullmer and Graziano, and did it with speed, power and footwork in equal measure. Every pound for pound list since is measured against him.",
  },
  {
    name: "Harry Greb",
    divisions: "Middleweight, Light Heavyweight",
    note: "The Pittsburgh Windmill fought around 300 times in the no-decision era and remains the only man ever to beat Gene Tunney. He won the middleweight title in 1923 and spent years giving weight to, and beating, leading light heavyweights and heavyweights, much of it while blind in one eye.",
  },
  {
    name: "Muhammad Ali",
    divisions: "Heavyweight",
    note: "Three-time heavyweight champion who beat Liston, Frazier and Foreman across two different decades. The Rumble in the Jungle and the Thrilla in Manila are the sport's defining nights, and no heavyweight in history faced a deeper list of opponents.",
  },
  {
    name: "Henry Armstrong",
    divisions: "Featherweight, Lightweight, Welterweight",
    note: "In 1938 Armstrong held the featherweight, lightweight and welterweight titles at the same time, three divisions at once, a feat nobody has repeated. He then defended the welterweight title 19 times in about two years, fighting behind a pressure style that never let an opponent rest.",
  },
  {
    name: "Joe Louis",
    divisions: "Heavyweight",
    note: "Heavyweight champion for nearly 12 years with 25 title defenses, both still records for the division. The one-round demolition of Max Schmeling in 1938 carried a whole nation with it, and his short, precise combinations set the technical template for the modern heavyweight.",
  },
  {
    name: "Willie Pep",
    divisions: "Featherweight",
    note: "Won 229 fights and held the featherweight title twice through the 1940s. His footwork and feints made him almost impossible to hit clean, and his four-fight series with Sandy Saddler, two wins apiece, is the defining featherweight rivalry.",
  },
  {
    name: "Benny Leonard",
    divisions: "Lightweight",
    note: "Lightweight champion from 1917, and he retired in the mid 1920s still unbeaten as champion. The brainiest fighter of his era, a master of distance and counterpunching, and the standard against whom later lightweight technicians were judged.",
  },
  {
    name: "Roberto Duran",
    divisions: "Lightweight, Welterweight, Super Welterweight, Middleweight",
    note: "The outstanding lightweight of his era, champion from 1972 to 1979, then he beat Sugar Ray Leonard in 1980 to take the welterweight title and was still winning world titles at middleweight at 37. Hands of Stone, four divisions, three decades, and a ferocity nobody taught him.",
  },
  {
    name: "Ezzard Charles",
    divisions: "Light Heavyweight, Heavyweight",
    note: "Beat Archie Moore three times and Charley Burley twice before he ever fought for a title, then took the heavyweight championship in 1949 and beat Joe Louis in his first big defense. The finest fighter of the 1940s not named Robinson, with arguably the deepest resume on this entire list.",
  },
  {
    name: "Manny Pacquiao",
    divisions: "Flyweight through Super Welterweight, eight divisions",
    note: "The only eight-division world champion in history, from flyweight in 1998 to welterweight titles more than a decade later, and a professional for 26 years. Barrera, Morales, Marquez, De La Hoya, Cotto and Thurman all lost to him, and the speed never left even as the weight climbed.",
  },
  {
    name: "Floyd Mayweather Jr.",
    divisions: "Super Featherweight, Lightweight, Super Lightweight, Welterweight, Super Welterweight",
    note: "Retired at 50-0 with titles in five divisions and wins over Pacquiao, De La Hoya, Canelo and Mosley. The most accurate defensive fighter of the modern era, hit rarely and beaten never.",
  },
  {
    name: "Sugar Ray Leonard",
    divisions: "Welterweight, Super Welterweight, Middleweight, Super Middleweight, Light Heavyweight",
    note: "Beat the other three kings of his era, Duran, Hearns and Hagler, plus Benitez, and won titles in five divisions. The 1987 win over Hagler, straight out of retirement, is the boldest gamble a fighter ever cashed.",
  },
  {
    name: "Archie Moore",
    divisions: "Light Heavyweight",
    note: "The Old Mongoose won 185 fights and a record 132 by knockout, and held the light heavyweight title into his forties. He beat Maxim, Johnson and Durelle, and was still good enough to challenge Marciano and Ali for the heavyweight title.",
  },
  {
    name: "Carlos Monzon",
    divisions: "Middleweight",
    note: "Middleweight champion for seven years with 14 defenses, and unbeaten across the last 13 years of his career. Beat Benvenuti, Napoles, Griffith and Valdez with a cold, methodical pressure that broke men down piece by piece.",
  },
  {
    name: "Marvin Hagler",
    divisions: "Middleweight",
    note: "Undisputed middleweight champion with 12 defenses, 11 of them by knockout. The three-round war with Hearns in 1985 remains the greatest short fight ever, and he beat Duran and Mugabi before the Leonard verdict closed his career.",
  },
  {
    name: "Pernell Whitaker",
    divisions: "Lightweight, Super Lightweight, Welterweight, Super Welterweight",
    note: "Titles in four divisions and a defensive mastery that made elite punchers swing at air. The 1993 draw with Chavez is still called one of the worst verdicts ever, because nearly everyone in the building had Whitaker winning clearly.",
  },
  {
    name: "Julio Cesar Chavez",
    divisions: "Super Featherweight, Lightweight, Super Lightweight",
    note: "Started his career 87-0, won titles in three divisions and defended 27 times. The last-round stoppage of Meldrick Taylor in 1990, with two seconds left, is the signature moment of Mexico's greatest champion.",
  },
  {
    name: "Thomas Hearns",
    divisions: "Welterweight through Light Heavyweight, five divisions",
    note: "The first fighter to win world titles in five divisions, with a right hand that knocked Duran and Cuevas cold. His classics in defeat, against Leonard in 1981 and Hagler in 1985, burnish the record rather than stain it.",
  },
  {
    name: "Rocky Marciano",
    divisions: "Heavyweight",
    note: "The only heavyweight champion to retire unbeaten, 49-0 with 43 knockouts. Beat Louis, Walcott and Charles, and simply walked through whatever came back at him.",
  },
  {
    name: "Roy Jones Jr.",
    divisions: "Middleweight, Super Middleweight, Light Heavyweight, Heavyweight",
    note: "At his 1990s peak the most gifted athlete the sport has seen, with titles from middleweight all the way to heavyweight. Beat Hopkins and Toney without either man taking a round that mattered.",
  },
  {
    name: "Bernard Hopkins",
    divisions: "Middleweight, Light Heavyweight",
    note: "Middleweight champion for a decade with 20 defenses, then still winning light heavyweight titles in his late forties. Trinidad, De La Hoya, Tarver and Pascal all lost to a man who was supposed to be finished years earlier.",
  },
  {
    name: "Alexis Arguello",
    divisions: "Featherweight, Super Featherweight, Lightweight",
    note: "Three-division champion with 62 knockouts and the most textbook power punching of his generation. His two wars with Aaron Pryor are among the finest fights ever put on film.",
  },
  {
    name: "Eder Jofre",
    divisions: "Bantamweight, Featherweight",
    note: "Brazil's Golden Bantam finished 72-2-4, held the bantamweight title across two reigns, and came back to win a featherweight title at 37. Only Fighting Harada ever beat him, twice, both times in Tokyo.",
  },
  {
    name: "Salvador Sanchez",
    divisions: "Featherweight",
    note: "Featherweight champion with nine defenses before a car crash killed him at 23. He beat Gomez, Lopez and a young Azumah Nelson, and the ceiling nobody ever saw is part of why he ranks this high.",
  },
  {
    name: "Mickey Walker",
    divisions: "Welterweight, Middleweight",
    note: "The Toy Bulldog won titles at welterweight and middleweight, then fought leading heavyweights while standing 5 foot 7. Beat Tiger Flowers and held his own with men a stone heavier across 17 years at the top.",
  },
  {
    name: "Barney Ross",
    divisions: "Lightweight, Super Lightweight, Welterweight",
    note: "Three-division champion who won trilogies against Tony Canzoneri and Jimmy McLarnin, and was never knocked out in 79 fights. He later won the Silver Star as a Marine at Guadalcanal.",
  },
  {
    name: "Gene Tunney",
    divisions: "Light Heavyweight, Heavyweight",
    note: "Beat Jack Dempsey twice, including the famous Long Count fight of 1927, and lost only once in 67 fights, to Harry Greb. The most cerebral heavyweight champion of the early era.",
  },
  {
    name: "Jack Dempsey",
    divisions: "Heavyweight",
    note: "The Manassa Mauler held the heavyweight title from 1919 to 1926 and drew boxing's first million-dollar gates. His destruction of Jess Willard in 1919 remains the benchmark for first-round ferocity.",
  },
  {
    name: "Joe Frazier",
    divisions: "Heavyweight",
    note: "Won the Fight of the Century against Ali in 1971 and pushed him through two more wars, the last in Manila. The left hook and the pressure never stopped coming, against anyone.",
  },
  {
    name: "George Foreman",
    divisions: "Heavyweight",
    note: "Stopped Frazier and Norton in two rounds each as a young champion, then regained the heavyweight title at 45 against Michael Moorer, the oldest champion in the sport's history. 68 knockouts in 76 wins.",
  },
  {
    name: "Larry Holmes",
    divisions: "Heavyweight",
    note: "Heavyweight champion for seven years with 20 defenses and the finest jab the division has seen. Beat Norton, Shavers and Cooney in his prime and was still beating ranked contenders in his forties.",
  },
  {
    name: "Lennox Lewis",
    divisions: "Heavyweight",
    note: "Beat every man he ever faced, avenging both of his losses, and retired as undisputed champion. Holyfield, Tyson, Tua and Vitali Klitschko were all handled behind a 6 foot 5 frame and a genuine jab.",
  },
  {
    name: "Evander Holyfield",
    divisions: "Cruiserweight, Heavyweight",
    note: "Undisputed champion at cruiserweight and again at heavyweight, and the only man to win the heavyweight title four times. Beat Tyson twice, Bowe, Foreman and Moorer across three decades of wars.",
  },
  {
    name: "Mike Tyson",
    divisions: "Heavyweight",
    note: "The youngest heavyweight champion ever at 20, and for three years the most feared puncher alive. He unified the titles by 1988 and defended nine times before the fall began.",
  },
  {
    name: "Oscar De La Hoya",
    divisions: "Super Featherweight through Middleweight, six divisions",
    note: "Titles in six divisions and the biggest American draw of his era. Beat Chavez twice, Whitaker, Quartey and Vargas, and fought everyone available for fifteen years.",
  },
  {
    name: "Juan Manuel Marquez",
    divisions: "Featherweight, Super Featherweight, Lightweight, Super Lightweight, Welterweight",
    note: "Four-division champion who fought Pacquiao four times and ended the rivalry with one perfect counter right hand in 2012. The finest counterpuncher of his generation, with Barrera and Casamayor also on the record.",
  },
  {
    name: "Erik Morales",
    divisions: "Super Bantamweight, Featherweight, Super Featherweight, Super Lightweight",
    note: "El Terrible won titles in four divisions and beat Pacquiao clearly in their first meeting. His three wars with Barrera are the defining trilogy of the little men in the 2000s.",
  },
  {
    name: "Marco Antonio Barrera",
    divisions: "Super Bantamweight, Featherweight, Super Featherweight",
    note: "Beat Naseem Hamed so thoroughly in 2001 that the Prince was never the same fighter, and won titles in three divisions. The Morales trilogy plus wins over McKinney and Tapia fill out a deep record.",
  },
  {
    name: "Felix Trinidad",
    divisions: "Welterweight, Super Welterweight, Middleweight",
    note: "Welterweight champion with 15 defenses and 35 knockouts in 42 wins. Beat De La Hoya, Vargas and Whitaker before Bernard Hopkins stopped the run up at middleweight.",
  },
  {
    name: "Canelo Alvarez",
    divisions: "Super Welterweight, Middleweight, Super Middleweight, Light Heavyweight",
    note: "Four-division champion and undisputed at super middleweight, with Golovkin, Kovalev, Lara and Trout on the record. The biggest draw of his era, and still adding to the ledger.",
  },
  {
    name: "Terence Crawford",
    divisions: "Lightweight, Super Lightweight, Welterweight, Super Middleweight",
    note: "Retired unbeaten at 42-0 as an undisputed champion in three divisions, something no man had done in the four-belt era. Made Spence and Canelo, both bigger names at bigger weights, look ordinary.",
  },
  {
    name: "Oleksandr Usyk",
    divisions: "Cruiserweight, Heavyweight",
    note: "Undisputed champion at cruiserweight and heavyweight without a defeat, and he did it in other men's backyards. Beat Joshua twice and Fury twice with footwork heavyweights are not supposed to have.",
  },
  {
    name: "Naoya Inoue",
    divisions: "Light Flyweight, Super Flyweight, Bantamweight, Super Bantamweight",
    note: "The Monster is undisputed in two divisions with 27 knockouts in 31 wins and barely a competitive round lost along the way. Beat Donaire twice and Fulton while climbing the weights.",
  },
  {
    name: "Andre Ward",
    divisions: "Super Middleweight, Light Heavyweight",
    note: "Retired 32-0 after beating Sergey Kovalev twice at light heavyweight, having already cleaned out super middleweight in the Super Six. Froch, Kessler and Dawson were all beaten without a scare.",
  },
  {
    name: "Joe Calzaghe",
    divisions: "Super Middleweight, Light Heavyweight",
    note: "Retired 46-0 with 21 defenses at super middleweight, then stepped up and beat Hopkins and Jones. Lacy and Kessler were unbeaten champions until the nights he took them apart.",
  },
  {
    name: "Ricardo Lopez",
    divisions: "Minimumweight, Light Flyweight",
    note: "Finito retired at 51-0-1 with 21 defenses at minimumweight, the most complete little man the sport has produced. Outboxed Rosendo Alvarez in their rematch and never lost in 16 years as a champion.",
  },
  {
    name: "Michael Spinks",
    divisions: "Light Heavyweight, Heavyweight",
    note: "Undisputed light heavyweight champion with ten defenses, then beat Larry Holmes in 1985 to become the first reigning light heavyweight champion to win the heavyweight title. His only defeat came against Tyson.",
  },
  {
    name: "Aaron Pryor",
    divisions: "Super Lightweight",
    note: "The Hawk finished 39-1 with 35 knockouts and two classic wins over Alexis Arguello. His junior welterweight reign was all pressure and all volume, round after round.",
  },
  {
    name: "Wilfredo Gomez",
    divisions: "Super Bantamweight, Featherweight, Super Featherweight",
    note: "Bazooka defended the super bantamweight title 17 times and every defense ended by knockout, a run no champion at any weight has matched. He also stopped Carlos Zarate in a meeting of unbeaten punchers.",
  },
  {
    name: "Sandy Saddler",
    divisions: "Featherweight, Super Featherweight",
    note: "Beat Willie Pep in three of their four fights and held the featherweight title across two reigns, with 103 knockouts. One of the hardest punchers the little divisions ever produced.",
  },
];
