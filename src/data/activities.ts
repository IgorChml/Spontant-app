import type { Activity, ActivityCategory } from '@/src/types';

export type { Activity, ActivityCategory };

export const ACTIVITIES: Activity[] = [
  // OUTDOOR ACTIVE (12)
  { id: 'oa_01', emoji: '🚴', name: 'Wycieczka rowerowa', category: 'outdoor_active', durationMin: 60, requiresLocation: true, searchQuery: 'ścieżka rowerowa', officeWorkerFriendly: false, indoorOnly: false },
  { id: 'oa_02', emoji: '🏃', name: 'Bieg w parku', category: 'outdoor_active', durationMin: 30, requiresLocation: true, searchQuery: 'park', officeWorkerFriendly: false, indoorOnly: false },
  { id: 'oa_03', emoji: '🏊', name: 'Pływanie na basenie', category: 'outdoor_active', durationMin: 60, requiresLocation: true, searchQuery: 'basen', officeWorkerFriendly: false, indoorOnly: false },
  { id: 'oa_04', emoji: '🧗', name: 'Wspinaczka na ściance', category: 'outdoor_active', durationMin: 90, requiresLocation: true, searchQuery: 'ścianka wspinaczkowa', officeWorkerFriendly: false, indoorOnly: false },
  { id: 'oa_05', emoji: '🏓', name: 'Ping pong w parku', category: 'outdoor_active', durationMin: 30, requiresLocation: true, searchQuery: 'park', officeWorkerFriendly: false, indoorOnly: false },
  { id: 'oa_06', emoji: '🏸', name: 'Badminton na świeżym powietrzu', category: 'outdoor_active', durationMin: 45, requiresLocation: true, searchQuery: 'park', officeWorkerFriendly: false, indoorOnly: false },
  { id: 'oa_07', emoji: '🚣', name: 'Kajakarstwo lub wioślarstwo', category: 'outdoor_active', durationMin: 120, requiresLocation: true, searchQuery: 'wypożyczalnia kajaków', officeWorkerFriendly: false, indoorOnly: false },
  { id: 'oa_08', emoji: '🏋️', name: 'Trening na siłowni plenerowej', category: 'outdoor_active', durationMin: 30, requiresLocation: true, searchQuery: 'siłownia plenerowa', officeWorkerFriendly: false, indoorOnly: false },
  { id: 'oa_09', emoji: '🧘', name: 'Yoga w parku', category: 'outdoor_active', durationMin: 45, requiresLocation: true, searchQuery: 'park', officeWorkerFriendly: false, indoorOnly: false },
  { id: 'oa_10', emoji: '🎾', name: 'Tenis na kortach miejskich', category: 'outdoor_active', durationMin: 60, requiresLocation: true, searchQuery: 'kort tenisowy', officeWorkerFriendly: false, indoorOnly: false },
  { id: 'oa_11', emoji: '⚽', name: 'Kopanie piłki na boisku', category: 'outdoor_active', durationMin: 60, requiresLocation: true, searchQuery: 'boisko', officeWorkerFriendly: false, indoorOnly: false },
  { id: 'oa_12', emoji: '🛹', name: 'Deskorolka w skateparku', category: 'outdoor_active', durationMin: 45, requiresLocation: true, searchQuery: 'skatepark', officeWorkerFriendly: false, indoorOnly: false },

  // OUTDOOR PASSIVE (14)
  { id: 'op_01', emoji: '🚶', name: 'Spacer po parku bez telefonu', category: 'outdoor_passive', durationMin: 30, requiresLocation: true, searchQuery: 'park', officeWorkerFriendly: true, indoorOnly: false },
  { id: 'op_02', emoji: '📷', name: 'Fotografowanie architektury okolicy', category: 'outdoor_passive', durationMin: 30, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'op_03', emoji: '🌅', name: 'Obserwowanie zachodu słońca', category: 'outdoor_passive', durationMin: 30, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'op_04', emoji: '🌸', name: 'Spacer wzdłuż rzeki lub kanału', category: 'outdoor_passive', durationMin: 45, requiresLocation: true, searchQuery: 'rzeka park', officeWorkerFriendly: true, indoorOnly: false },
  { id: 'op_05', emoji: '🌿', name: 'Identyfikacja roślin w parku', category: 'outdoor_passive', durationMin: 30, requiresLocation: true, searchQuery: 'park', officeWorkerFriendly: false, indoorOnly: false },
  { id: 'op_06', emoji: '🚌', name: 'Przejazd autobusem nieznaną trasą', category: 'outdoor_passive', durationMin: 45, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'op_07', emoji: '🧘', name: 'Medytacja na ławce w parku', category: 'outdoor_passive', durationMin: 20, requiresLocation: true, searchQuery: 'park', officeWorkerFriendly: true, indoorOnly: false },
  { id: 'op_08', emoji: '🗺️', name: 'Eksploracja nowej dzielnicy', category: 'outdoor_passive', durationMin: 60, officeWorkerFriendly: false, indoorOnly: false },
  { id: 'op_09', emoji: '🎭', name: 'Obserwowanie ulicznego artysty', category: 'outdoor_passive', durationMin: 20, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'op_10', emoji: '🌻', name: 'Wizyta w ogrodzie botanicznym', category: 'outdoor_passive', durationMin: 60, requiresLocation: true, searchQuery: 'ogród botaniczny', officeWorkerFriendly: true, indoorOnly: false },
  { id: 'op_11', emoji: '⛅', name: 'Obserwowanie chmur — bez planu', category: 'outdoor_passive', durationMin: 15, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'op_12', emoji: '🌆', name: 'Znajdź najwyższy punkt w okolicy', category: 'outdoor_passive', durationMin: 45, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'op_13', emoji: '🚶‍♀️', name: 'Spacer inną drogą powrotną z pracy', category: 'outdoor_passive', durationMin: 30, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'op_14', emoji: '🌳', name: 'Usiądź pod drzewem bez telefonu', category: 'outdoor_passive', durationMin: 20, requiresLocation: true, searchQuery: 'park', officeWorkerFriendly: true, indoorOnly: false },

  // INDOOR CREATIVE (14)
  { id: 'ic_01', emoji: '🎨', name: 'Rysowanie lub malowanie', category: 'indoor_creative', durationMin: 60, officeWorkerFriendly: false, indoorOnly: true },
  { id: 'ic_02', emoji: '📝', name: 'Pisanie w dzienniku', category: 'indoor_creative', durationMin: 30, officeWorkerFriendly: true, indoorOnly: true },
  { id: 'ic_03', emoji: '🎵', name: 'Komponowanie playlisty muzycznej', category: 'indoor_creative', durationMin: 30, officeWorkerFriendly: true, indoorOnly: true },
  { id: 'ic_04', emoji: '🎸', name: 'Gra na instrumencie', category: 'indoor_creative', durationMin: 30, officeWorkerFriendly: false, indoorOnly: true },
  { id: 'ic_05', emoji: '✂️', name: 'Origami — złóż coś nowego', category: 'indoor_creative', durationMin: 30, officeWorkerFriendly: true, indoorOnly: true },
  { id: 'ic_06', emoji: '🖼️', name: 'Wizyta w galerii sztuki', category: 'indoor_creative', durationMin: 60, requiresLocation: true, searchQuery: 'galeria sztuki', officeWorkerFriendly: true, indoorOnly: true },
  { id: 'ic_07', emoji: '📚', name: 'Wizyta w bibliotece', category: 'indoor_creative', durationMin: 60, requiresLocation: true, searchQuery: 'biblioteka', officeWorkerFriendly: true, indoorOnly: true },
  { id: 'ic_08', emoji: '📸', name: 'Edytowanie zdjęć ze smartfona', category: 'indoor_creative', durationMin: 30, officeWorkerFriendly: true, indoorOnly: true },
  { id: 'ic_09', emoji: '✍️', name: 'Napisz list do kogoś bliskiego', category: 'indoor_creative', durationMin: 20, officeWorkerFriendly: true, indoorOnly: true },
  { id: 'ic_10', emoji: '🧩', name: 'Puzzle 100 elementów', category: 'indoor_creative', durationMin: 60, officeWorkerFriendly: false, indoorOnly: true },
  { id: 'ic_11', emoji: '📖', name: 'Czytaj rozdział książki bez przerw', category: 'indoor_creative', durationMin: 30, officeWorkerFriendly: true, indoorOnly: true },
  { id: 'ic_12', emoji: '🎧', name: 'Medytacja z przewodnikiem audio', category: 'indoor_creative', durationMin: 20, officeWorkerFriendly: true, indoorOnly: true },
  { id: 'ic_13', emoji: '📓', name: '3 rzeczy za które jesteś wdzięczny', category: 'indoor_creative', durationMin: 10, officeWorkerFriendly: true, indoorOnly: true },
  { id: 'ic_14', emoji: '🧶', name: 'Nauka szydełkowania lub robótek', category: 'indoor_creative', durationMin: 60, officeWorkerFriendly: false, indoorOnly: true },

  // INDOOR FOOD (10)
  { id: 'if_01', emoji: '🍳', name: 'Ugotuj coś nowego z przepisu', category: 'indoor_food', durationMin: 60, officeWorkerFriendly: false, indoorOnly: true },
  { id: 'if_02', emoji: '☕', name: 'Kawa w nowej kawiarni w okolicy', category: 'indoor_food', durationMin: 30, requiresLocation: true, searchQuery: 'kawiarnia', officeWorkerFriendly: true, indoorOnly: true },
  { id: 'if_03', emoji: '🍽️', name: 'Lunch w restauracji którą mijasz codziennie', category: 'indoor_food', durationMin: 60, requiresLocation: true, searchQuery: 'restauracja', officeWorkerFriendly: true, indoorOnly: true },
  { id: 'if_04', emoji: '🧁', name: 'Pieczenie muffinek lub brownie', category: 'indoor_food', durationMin: 60, officeWorkerFriendly: false, indoorOnly: true },
  { id: 'if_05', emoji: '🍵', name: 'Ceremonia herbaty — powolna i uważna', category: 'indoor_food', durationMin: 20, officeWorkerFriendly: true, indoorOnly: true },
  { id: 'if_06', emoji: '🥗', name: 'Przygotowanie smoothie bowl', category: 'indoor_food', durationMin: 20, officeWorkerFriendly: false, indoorOnly: true },
  { id: 'if_07', emoji: '🫕', name: 'Gotowanie zupy od podstaw', category: 'indoor_food', durationMin: 90, officeWorkerFriendly: false, indoorOnly: true },
  { id: 'if_08', emoji: '🍫', name: 'Degustacja różnych czekolad', category: 'indoor_food', durationMin: 15, officeWorkerFriendly: true, indoorOnly: true },
  { id: 'if_09', emoji: '🥪', name: 'Odkryj lokalny sklep z kanapkami', category: 'indoor_food', durationMin: 15, requiresLocation: true, searchQuery: 'kanapki lunch bar', officeWorkerFriendly: true, indoorOnly: true },
  { id: 'if_10', emoji: '🍜', name: 'Azjatycka zupa — wybierz nowe miejsce', category: 'indoor_food', durationMin: 45, requiresLocation: true, searchQuery: 'azjatycka restauracja', officeWorkerFriendly: true, indoorOnly: true },

  // SOCIAL (10)
  { id: 'so_01', emoji: '📞', name: 'Zadzwoń do znajomego bez powodu', category: 'social', durationMin: 20, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'so_02', emoji: '💌', name: 'Wyślij wiadomość do kogoś dawno niesłyszanego', category: 'social', durationMin: 10, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'so_03', emoji: '🎁', name: 'Przygotuj niespodziankę dla kogoś bliskiego', category: 'social', durationMin: 30, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'so_04', emoji: '💬', name: 'Pogadaj z baristą bez scrollowania telefonu', category: 'social', durationMin: 30, requiresLocation: true, searchQuery: 'kawiarnia', officeWorkerFriendly: true, indoorOnly: false },
  { id: 'so_05', emoji: '🏫', name: 'Odwiedź kogoś bez zapowiedzi', category: 'social', durationMin: 120, officeWorkerFriendly: false, indoorOnly: false },
  { id: 'so_06', emoji: '🤝', name: 'Porozmawiaj z sąsiadem', category: 'social', durationMin: 15, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'so_07', emoji: '🎯', name: 'Wyzwij znajomego na partię gry planszowej', category: 'social', durationMin: 45, requiresLocation: true, searchQuery: 'kawiarnia planszówkowa', officeWorkerFriendly: false, indoorOnly: false },
  { id: 'so_08', emoji: '👁️', name: 'Obserwuj świat w kawiarni bez ekranu', category: 'social', durationMin: 30, requiresLocation: true, searchQuery: 'kawiarnia', officeWorkerFriendly: true, indoorOnly: false },
  { id: 'so_09', emoji: '🍺', name: 'Umów się spontanicznie na piwo lub kawę', category: 'social', durationMin: 90, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'so_10', emoji: '👥', name: 'Idź na spotkanie grupy zainteresowań', category: 'social', durationMin: 120, requiresLocation: true, searchQuery: 'klub spotkania', officeWorkerFriendly: false, indoorOnly: false },

  // SOLO DISCOVERY (10)
  { id: 'sd_01', emoji: '🚪', name: 'Wejdź do budynku którego nigdy nie odwiedziłeś', category: 'solo_discovery', durationMin: 15, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'sd_02', emoji: '🚋', name: 'Jedź komunikacją do losowej stacji końcowej', category: 'solo_discovery', durationMin: 60, officeWorkerFriendly: false, indoorOnly: false },
  { id: 'sd_03', emoji: '🔍', name: 'Znajdź najstarszy budynek w okolicy', category: 'solo_discovery', durationMin: 30, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'sd_04', emoji: '🎪', name: 'Idź na targ lub jarmark', category: 'solo_discovery', durationMin: 45, requiresLocation: true, searchQuery: 'targ jarmark', officeWorkerFriendly: true, indoorOnly: false },
  { id: 'sd_05', emoji: '🏛️', name: 'Wejdź do kościoła lub świątyni dla spokoju', category: 'solo_discovery', durationMin: 20, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'sd_06', emoji: '📻', name: 'Słuchaj radia zamiast Spotify przez godzinę', category: 'solo_discovery', durationMin: 60, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'sd_07', emoji: '🗺️', name: 'Rzucaj monetą na każdym skrzyżowaniu przez 30 min', category: 'solo_discovery', durationMin: 30, officeWorkerFriendly: false, indoorOnly: false },
  { id: 'sd_08', emoji: '🌃', name: 'Nocny spacer po nieznanej okolicy', category: 'solo_discovery', durationMin: 30, officeWorkerFriendly: false, indoorOnly: false },
  { id: 'sd_09', emoji: '🎰', name: 'Odwiedź sklep z używaną elektroniką lub winylami', category: 'solo_discovery', durationMin: 30, requiresLocation: true, searchQuery: 'second hand sklep', officeWorkerFriendly: true, indoorOnly: false },
  { id: 'sd_10', emoji: '🧭', name: 'Idź tam gdzie jeszcze nie byłeś — 15 minut piechotą', category: 'solo_discovery', durationMin: 30, officeWorkerFriendly: false, indoorOnly: false },

  // HIDDEN GEM (10)
  { id: 'hg_01', emoji: '🛖', name: 'Znajdź ukryty park lub ogród', category: 'hidden_gem', durationMin: 45, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'hg_02', emoji: '🎨', name: 'Znajdź street art w swojej okolicy', category: 'hidden_gem', durationMin: 30, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'hg_03', emoji: '🏚️', name: 'Odkryj historię starego budynku', category: 'hidden_gem', durationMin: 30, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'hg_04', emoji: '🧺', name: 'Kup coś lokalnego na targu lub bazarze', category: 'hidden_gem', durationMin: 30, requiresLocation: true, searchQuery: 'targ bazar', officeWorkerFriendly: true, indoorOnly: false },
  { id: 'hg_05', emoji: '📮', name: 'Znajdź pocztówkę w antykwariacie', category: 'hidden_gem', durationMin: 30, requiresLocation: true, searchQuery: 'antykwariat', officeWorkerFriendly: true, indoorOnly: false },
  { id: 'hg_06', emoji: '🎵', name: 'Odkryj lokalny lokal z muzyką na żywo', category: 'hidden_gem', durationMin: 90, requiresLocation: true, searchQuery: 'muzyka na żywo pub', officeWorkerFriendly: false, indoorOnly: false },
  { id: 'hg_07', emoji: '🍴', name: 'Zjedz w restauracji za mniej niż 30 PLN', category: 'hidden_gem', durationMin: 30, requiresLocation: true, searchQuery: 'bar mleczny tania restauracja', officeWorkerFriendly: true, indoorOnly: false },
  { id: 'hg_08', emoji: '🎭', name: 'Odwiedź małe muzeum które zaskoczy', category: 'hidden_gem', durationMin: 60, requiresLocation: true, searchQuery: 'muzeum', officeWorkerFriendly: true, indoorOnly: true },
  { id: 'hg_09', emoji: '🚂', name: 'Jedź pociągiem do sąsiedniego miasta i z powrotem', category: 'hidden_gem', durationMin: 120, officeWorkerFriendly: false, indoorOnly: false },
  { id: 'hg_10', emoji: '📚', name: 'Kup książkę w pobliskiej księgarni', category: 'hidden_gem', durationMin: 30, requiresLocation: true, searchQuery: 'księgarnia', officeWorkerFriendly: true, indoorOnly: true },

  // OFFICE BREAK (10 distinct, all officeWorkerFriendly: true)
  { id: 'ob_01', emoji: '🧘‍♂️', name: '10-minutowy stretching w parku', category: 'office_break', durationMin: 15, requiresLocation: true, searchQuery: 'park', officeWorkerFriendly: true, indoorOnly: false },
  { id: 'ob_02', emoji: '💧', name: 'Wyskocz po wodę i nie wracaj od razu', category: 'office_break', durationMin: 15, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'ob_03', emoji: '🌺', name: 'Kup kwiaty w pobliskiej kwiaciarni', category: 'office_break', durationMin: 15, requiresLocation: true, searchQuery: 'kwiaciarnia', officeWorkerFriendly: true, indoorOnly: false },
  { id: 'ob_04', emoji: '🗞️', name: 'Kup gazetę i przejrzyj przy kawie', category: 'office_break', durationMin: 30, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'ob_05', emoji: '🖊️', name: 'Szkicowanie widoku przez okno biura', category: 'office_break', durationMin: 20, officeWorkerFriendly: true, indoorOnly: true },
  { id: 'ob_06', emoji: '🌬️', name: 'Ćwiczenia oddechowe 4-7-8 na świeżym powietrzu', category: 'office_break', durationMin: 10, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'ob_07', emoji: '☕', name: 'Espresso na stojąco jak Włoch', category: 'office_break', durationMin: 10, requiresLocation: true, searchQuery: 'kawiarnia', officeWorkerFriendly: true, indoorOnly: true },
  { id: 'ob_08', emoji: '🌳', name: 'Usiądź na ławce i obserwuj bez telefonu', category: 'office_break', durationMin: 15, requiresLocation: true, searchQuery: 'park', officeWorkerFriendly: true, indoorOnly: false },
  { id: 'ob_09', emoji: '📓', name: 'Zapisz trzy myśli które masz w głowie', category: 'office_break', durationMin: 10, officeWorkerFriendly: true, indoorOnly: true },
  { id: 'ob_10', emoji: '🚶', name: 'Szybki spacer — 10 minut bez celu', category: 'office_break', durationMin: 10, officeWorkerFriendly: true, indoorOnly: false },

  // QUICK ESCAPE (10, durationMin <= 15)
  { id: 'qe_01', emoji: '🎵', name: 'Zatańcz do jednej ulubionej piosenki', category: 'quick_escape', durationMin: 5, officeWorkerFriendly: false, indoorOnly: true },
  { id: 'qe_02', emoji: '🧊', name: 'Zimny prysznic i reset głowy', category: 'quick_escape', durationMin: 10, officeWorkerFriendly: false, indoorOnly: true },
  { id: 'qe_03', emoji: '📸', name: 'Zrób 5 ciekawych zdjęć w 5 minut', category: 'quick_escape', durationMin: 5, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'qe_04', emoji: '🧩', name: 'Rozwiąż zagadkę logiczną', category: 'quick_escape', durationMin: 15, officeWorkerFriendly: true, indoorOnly: true },
  { id: 'qe_05', emoji: '🌬️', name: 'Oddychanie pudełkowe — 5 minut skupienia', category: 'quick_escape', durationMin: 5, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'qe_06', emoji: '🦆', name: 'Nakarm kaczki w parku', category: 'quick_escape', durationMin: 15, requiresLocation: true, searchQuery: 'park staw', officeWorkerFriendly: true, indoorOnly: false },
  { id: 'qe_07', emoji: '📵', name: 'Wyłącz telefon celowo na 30 minut', category: 'quick_escape', durationMin: 5, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'qe_08', emoji: '🎲', name: 'Rzuć monetą i zrób coś spontanicznego', category: 'quick_escape', durationMin: 5, officeWorkerFriendly: true, indoorOnly: false },
  { id: 'qe_09', emoji: '🌱', name: 'Podlej kwiaty i zaopiekuj się roślinami', category: 'quick_escape', durationMin: 10, officeWorkerFriendly: false, indoorOnly: true },
  { id: 'qe_10', emoji: '💆', name: 'Masaż szyi i rąk — 5 minut', category: 'quick_escape', durationMin: 5, officeWorkerFriendly: true, indoorOnly: true },

  // EVENING OUT (10)
  { id: 'eo_01', emoji: '🌃', name: 'Wieczorny spacer po oświetlonym mieście', category: 'evening_out', durationMin: 45, officeWorkerFriendly: false, indoorOnly: false },
  { id: 'eo_02', emoji: '🎭', name: 'Spektakl teatralny lub impro', category: 'evening_out', durationMin: 120, requiresLocation: true, searchQuery: 'teatr', officeWorkerFriendly: false, indoorOnly: true },
  { id: 'eo_03', emoji: '🎬', name: 'Kino — film który chciałeś zobaczyć', category: 'evening_out', durationMin: 120, requiresLocation: true, searchQuery: 'kino', officeWorkerFriendly: false, indoorOnly: true },
  { id: 'eo_04', emoji: '🎵', name: 'Koncert lub muzyka na żywo', category: 'evening_out', durationMin: 120, requiresLocation: true, searchQuery: 'koncert muzyka na żywo', officeWorkerFriendly: false, indoorOnly: false },
  { id: 'eo_05', emoji: '🍷', name: 'Degustacja wina w wine barze', category: 'evening_out', durationMin: 90, requiresLocation: true, searchQuery: 'wine bar winiarnia', officeWorkerFriendly: false, indoorOnly: true },
  { id: 'eo_06', emoji: '🎲', name: 'Gry planszowe w kawiarni z planszówkami', category: 'evening_out', durationMin: 120, requiresLocation: true, searchQuery: 'kawiarnia planszówkowa', officeWorkerFriendly: false, indoorOnly: true },
  { id: 'eo_07', emoji: '🌌', name: 'Obserwacja gwiazd poza miastem', category: 'evening_out', durationMin: 60, officeWorkerFriendly: false, indoorOnly: false },
  { id: 'eo_08', emoji: '🍜', name: 'Kolacja w restauracji na którą "nie ma czasu"', category: 'evening_out', durationMin: 90, requiresLocation: true, searchQuery: 'restauracja', officeWorkerFriendly: false, indoorOnly: true },
  { id: 'eo_09', emoji: '🎤', name: 'Wieczór karaoke', category: 'evening_out', durationMin: 90, requiresLocation: true, searchQuery: 'karaoke', officeWorkerFriendly: false, indoorOnly: true },
  { id: 'eo_10', emoji: '🎯', name: 'Escape room z przyjaciółmi lub solo', category: 'evening_out', durationMin: 60, requiresLocation: true, searchQuery: 'escape room', officeWorkerFriendly: false, indoorOnly: true },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const CATEGORY_GRADIENTS: Record<ActivityCategory, readonly [string, string]> = {
  outdoor_active: ['#1D9E75', '#0A5C46'],
  outdoor_passive: ['#1D9E75', '#0A5C46'],
  indoor_creative: ['#7F77DD', '#3D3699'],
  indoor_food: ['#EF9F27', '#BF7A0D'],
  social: ['#5C6BC0', '#3949AB'],
  solo_discovery: ['#7F77DD', '#3D3699'],
  hidden_gem: ['#EF9F27', '#BF7A0D'],
  office_break: ['#5C6BC0', '#3949AB'],
  quick_escape: ['#1D9E75', '#0A5C46'],
  evening_out: ['#7F77DD', '#3D3699'],
};

export function getActivityGradient(activity: Activity): readonly [string, string] {
  return CATEGORY_GRADIENTS[activity.category] ?? ['#7F77DD', '#3D3699'];
}

export function getRandomActivity(maxMinutes?: number): Activity {
  const pool = maxMinutes
    ? ACTIVITIES.filter((a) => a.durationMin <= maxMinutes)
    : ACTIVITIES;
  const src = pool.length > 0 ? pool : ACTIVITIES;
  return src[Math.floor(Math.random() * src.length)];
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  if (minutes === 60) return '1 godz';
  if (minutes === 120) return '2 godz';
  if (minutes >= 480) return 'Cały dzień';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}
