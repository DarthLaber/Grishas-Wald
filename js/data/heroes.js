/* KLASSEN (Helden).
   Jede Klasse: Name, zwei Farben, Start-LP, Sprite, Startdeck und Start-Skill.
   Skill-Hooks (alle optional):
     onCardPlayed(card, def) – nach jeder ausgespielten Karte
     onCombatStart()         – zu Beginn jedes Kampfes
   Neue Klasse = neuer Eintrag. Belohnungen und Quellen richten sich automatisch nach den Farben. */
const HEROES = {
  ritter: {
    n: 'Ritter', colors: ['R', 'G'], hp: 60, spr: 'hero',
    desc: 'Gepanzerter Kämpfer. Rote Angriffe bauen Wut auf, grüne Karten halten stand.',
    deck: ['manaR', 'manaR', 'manaR', 'manaG', 'manaG', 'manaG', 'schlag', 'schlag', 'schlag', 'abwehr', 'abwehr', 'abwehr', 'doppelhieb', 'rinde'],
    skill: {
      n: 'Kampfeslust', d: 'Jeder gespielte Angriff gibt dir 1 Wut.',
      onCardPlayed: (card, def) => { if (def.t === 'atk' && !def.noWut) addWut(1); }
    }
  }
};
const hero = () => HEROES[(run && run.hero) || 'ritter'];
