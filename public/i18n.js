/* Every visible word, in eight languages. Plural pairs are [one, other]. */
window.ECHO_I18N = {
  en: {
    name: 'English',
    nav: { voyage: 'The voyage', mine: 'My signals', lang: 'Language', sound: 'Sound' },
    home: {
      title: 'Send a message into space.',
      lead: 'It travels at the speed of light. In return, you receive one from a stranger.',
      label: 'Your message', send: 'Send', sending: 'Sending…', left: ['{n} character left', '{n} characters left']
    },
    legs: [
      ['1.3 seconds', 'Your signal passes the Moon.', 'The Earth setting behind the grey, cratered horizon of the Moon.'],
      ['43 minutes', 'The orbit of Jupiter, on average.', 'Jupiter and its Great Red Spot.'],
      ['1 h 20', 'Saturn, lit from behind.', 'Saturn against the light, its rings glowing.'],
      ['4 hours', 'Neptune, the last planet.', 'The blue disc of Neptune.'],
      ['5 h 30', 'The Earth is no more than a dot.', 'The Earth, a pale dot in a ray of light.'],
      ['A little over a day', 'Your words are farther away than anything humanity has built.', 'Thousands of galaxies.']
    ],
    legCta: 'Send a message',
    trip: ['Departure', 'The Moon, 1.3 seconds', 'Jupiter, 43 minutes', 'Saturn, 1 h 20', 'Neptune, 4 hours', 'The Earth is a dot, 5 h 30', 'Beyond'],
    skip: 'Skip',
    got: {
      where: 'Sent by a stranger on {date}. It is {dist} away.',
      whereOld: 'This signal is now {dist} away.',
      historical: 'No new message from a stranger right now, so here is a real transmission from the history of spaceflight.', source: 'Source',
      follow: 'Follow your signal',
      again: 'Send another signal', report: 'Report this message',
      ask: 'This message will be sent for review.', yes: 'Report', no: 'Cancel',
      done: 'Thank you. This message has been reported.',
      emptyTitle: 'Your signal is on its way.', empty: 'You have already received every message in the sky. Come back later for a new one.'
    },
    mine: {
      title: 'My signals', none: 'You have not sent a signal yet.',
      warn: 'These signals are tied to this browser. If you erase its data, you will no longer be able to follow them.',
      sent: 'Sent on {date}', got0: 'Not received yet', got: ['Received once', 'Received {n} times'], hidden: 'Hidden, awaiting review',
      at: ['Leaving Earth', 'Beyond the Moon', 'Beyond Jupiter', 'Beyond Saturn', 'Beyond Neptune', 'The Earth is a dot', 'Farther than anything humanity has built']
    },
    err: {
      empty: 'Write a message first.', link: 'Links are not allowed.', long: 'The message is too long.',
      limit: 'Too many signals at once. Try again in {t}.', offline: 'You are offline. Your message stays here until the network returns.',
      net: 'The signal did not leave. Check your connection and try again.', server: 'The signal did not leave. Try again in a moment.'
    },
    foot: { total: ['{n} signal on its way', '{n} signals on their way'], truth: 'Distances are computed at the speed of light. No antenna transmits these messages.', privacy: 'No account, no cookie, no tracker.', code: 'Source code' },
    ly: '{n} light-years', units: [[1e12, '{n} trillion kilometres'], [1e9, '{n} billion kilometres'], [1e6, '{n} million kilometres'], [1, '{n} kilometres']]
  },
  fr: {
    name: 'Français',
    nav: { voyage: 'Le voyage', mine: 'Mes signaux', lang: 'Langue', sound: 'Son' },
    home: {
      title: 'Envoie un message dans l’espace.',
      lead: 'Il part à la vitesse de la lumière. En échange, tu reçois celui d’un inconnu.',
      label: 'Ton message', send: 'Envoyer', sending: 'Envoi…', left: ['{n} caractère restant', '{n} caractères restants']
    },
    legs: [
      ['1,3 seconde', 'Ton signal dépasse la Lune.', 'La Terre se couche derrière l’horizon gris et cratérisé de la Lune.'],
      ['43 minutes', 'L’orbite de Jupiter, en moyenne.', 'Jupiter et sa Grande Tache rouge.'],
      ['1 h 20', 'Saturne, à contre-jour.', 'Saturne à contre-jour, ses anneaux éclairés par derrière.'],
      ['4 heures', 'Neptune, la dernière planète.', 'Le disque bleu de Neptune.'],
      ['5 h 30', 'La Terre n’est plus qu’un point.', 'La Terre, un point pâle dans un rayon de lumière.'],
      ['Un peu plus d’un jour', 'Tes mots sont plus loin que tout objet construit par l’humanité.', 'Des milliers de galaxies.']
    ],
    legCta: 'Envoyer un message',
    trip: ['Départ', 'La Lune, 1,3 seconde', 'Jupiter, 43 minutes', 'Saturne, 1 h 20', 'Neptune, 4 heures', 'La Terre est un point, 5 h 30', 'Au-delà'],
    skip: 'Passer',
    got: {
      where: 'Envoyé par un inconnu le {date}. Il est à {dist} d’ici.',
      whereOld: 'Ce signal est à {dist} d’ici.',
      historical: 'Pas de nouveau message d’inconnu pour l’instant : voici une vraie transmission de l’histoire spatiale.', source: 'Source',
      follow: 'Suivre ton signal',
      again: 'Envoyer un autre signal', report: 'Signaler ce message',
      ask: 'Ce message sera envoyé en relecture.', yes: 'Signaler', no: 'Annuler',
      done: 'Merci. Ce message est signalé.',
      emptyTitle: 'Ton signal est parti.', empty: 'Tu as déjà reçu tous les messages du ciel. Reviens plus tard pour en recevoir un nouveau.'
    },
    mine: {
      title: 'Mes signaux', none: 'Tu n’as pas encore envoyé de signal.',
      warn: 'Ces signaux sont liés à ce navigateur. Si tu effaces ses données, tu ne pourras plus les suivre.',
      sent: 'Envoyé le {date}', got0: 'Pas encore reçu', got: ['Reçu une fois', 'Reçu {n} fois'], hidden: 'Masqué, en attente de relecture',
      at: ['Il quitte la Terre', 'Au-delà de la Lune', 'Au-delà de Jupiter', 'Au-delà de Saturne', 'Au-delà de Neptune', 'La Terre est un point', 'Plus loin que tout objet construit par l’humanité']
    },
    err: {
      empty: 'Écris d’abord un message.', link: 'Les liens ne sont pas autorisés.', long: 'Le message est trop long.',
      limit: 'Trop de signaux d’un coup. Réessaie dans {t}.', offline: 'Tu es hors ligne. Ton message reste ici jusqu’au retour du réseau.',
      net: 'Le signal n’est pas parti. Vérifie ta connexion et réessaie.', server: 'Le signal n’est pas parti. Réessaie dans un instant.'
    },
    foot: { total: ['{n} signal en route', '{n} signaux en route'], truth: 'Les distances sont calculées à la vitesse de la lumière. Aucune antenne n’émet ces messages.', privacy: 'Ni compte, ni cookie, ni traceur.', code: 'Code source' },
    ly: '{n} années-lumière', units: [[1e9, '{n} milliards de kilomètres'], [1e6, '{n} millions de kilomètres'], [1, '{n} kilomètres']]
  },
  es: {
    name: 'Español',
    nav: { voyage: 'El viaje', mine: 'Mis señales', lang: 'Idioma', sound: 'Sonido' },
    home: {
      title: 'Envía un mensaje al espacio.',
      lead: 'Viaja a la velocidad de la luz. A cambio, recibes el de un desconocido.',
      label: 'Tu mensaje', send: 'Enviar', sending: 'Enviando…', left: ['Queda {n} carácter', 'Quedan {n} caracteres']
    },
    legs: [
      ['1,3 segundos', 'Tu señal deja atrás la Luna.', 'La Tierra se pone tras el horizonte gris y lleno de cráteres de la Luna.'],
      ['43 minutos', 'La órbita de Júpiter, de media.', 'Júpiter y su Gran Mancha Roja.'],
      ['1 h 20', 'Saturno, a contraluz.', 'Saturno a contraluz, con los anillos iluminados por detrás.'],
      ['4 horas', 'Neptuno, el último planeta.', 'El disco azul de Neptuno.'],
      ['5 h 30', 'La Tierra ya es solo un punto.', 'La Tierra, un punto pálido en un rayo de luz.'],
      ['Poco más de un día', 'Tus palabras están más lejos que cualquier objeto construido por la humanidad.', 'Miles de galaxias.']
    ],
    legCta: 'Enviar un mensaje',
    trip: ['Salida', 'La Luna, 1,3 segundos', 'Júpiter, 43 minutos', 'Saturno, 1 h 20', 'Neptuno, 4 horas', 'La Tierra es un punto, 5 h 30', 'Más allá'],
    skip: 'Saltar',
    got: {
      where: 'Lo envió un desconocido el {date}. Está a {dist} de aquí.',
      whereOld: 'Esta señal está a {dist} de aquí.',
      historical: 'Ahora no hay ningún mensaje nuevo de un desconocido: aquí tienes una transmisión real de la historia espacial.', source: 'Fuente',
      follow: 'Seguir tu señal',
      again: 'Enviar otra señal', report: 'Denunciar este mensaje',
      ask: 'Este mensaje se enviará a revisión.', yes: 'Denunciar', no: 'Cancelar',
      done: 'Gracias. El mensaje ha sido denunciado.',
      emptyTitle: 'Tu señal está en camino.', empty: 'Ya has recibido todos los mensajes del cielo. Vuelve más tarde para recibir uno nuevo.'
    },
    mine: {
      title: 'Mis señales', none: 'Todavía no has enviado ninguna señal.',
      warn: 'Estas señales están vinculadas a este navegador. Si borras sus datos, ya no podrás seguirlas.',
      sent: 'Enviada el {date}', got0: 'Aún sin recibir', got: ['Recibida una vez', 'Recibida {n} veces'], hidden: 'Oculta, pendiente de revisión',
      at: ['Saliendo de la Tierra', 'Más allá de la Luna', 'Más allá de Júpiter', 'Más allá de Saturno', 'Más allá de Neptuno', 'La Tierra es un punto', 'Más lejos que cualquier objeto construido por la humanidad']
    },
    err: {
      empty: 'Escribe primero un mensaje.', link: 'No se permiten enlaces.', long: 'El mensaje es demasiado largo.',
      limit: 'Demasiadas señales seguidas. Inténtalo de nuevo en {t}.', offline: 'No tienes conexión. Tu mensaje se queda aquí hasta que vuelva la red.',
      net: 'La señal no ha salido. Comprueba tu conexión e inténtalo de nuevo.', server: 'La señal no ha salido. Inténtalo de nuevo en un momento.'
    },
    foot: { total: ['{n} señal en camino', '{n} señales en camino'], truth: 'Las distancias se calculan a la velocidad de la luz. Ninguna antena emite estos mensajes.', privacy: 'Sin cuenta, sin cookies, sin rastreadores.', code: 'Código fuente' },
    ly: '{n} años luz', units: [[1e12, '{n} billones de kilómetros'], [1e6, '{n} millones de kilómetros'], [1, '{n} kilómetros']]
  },
  de: {
    name: 'Deutsch',
    nav: { voyage: 'Die Reise', mine: 'Meine Signale', lang: 'Sprache', sound: 'Ton' },
    home: {
      title: 'Schick eine Nachricht ins All.',
      lead: 'Sie reist mit Lichtgeschwindigkeit. Dafür bekommst du die Nachricht eines Unbekannten.',
      label: 'Deine Nachricht', send: 'Senden', sending: 'Senden…', left: ['Noch {n} Zeichen', 'Noch {n} Zeichen']
    },
    legs: [
      ['1,3 Sekunden', 'Dein Signal passiert den Mond.', 'Die Erde geht hinter dem grauen, kraterübersäten Mondhorizont unter.'],
      ['43 Minuten', 'Die Jupiterbahn, im Mittel.', 'Jupiter und sein Großer Roter Fleck.'],
      ['1 h 20', 'Saturn im Gegenlicht.', 'Saturn im Gegenlicht, die Ringe von hinten beleuchtet.'],
      ['4 Stunden', 'Neptun, der letzte Planet.', 'Die blaue Scheibe des Neptun.'],
      ['5 h 30', 'Die Erde ist nur noch ein Punkt.', 'Die Erde, ein blasser Punkt in einem Lichtstrahl.'],
      ['Etwas mehr als ein Tag', 'Deine Worte sind weiter entfernt als alles, was die Menschheit je gebaut hat.', 'Tausende Galaxien.']
    ],
    legCta: 'Nachricht senden',
    trip: ['Start', 'Der Mond, 1,3 Sekunden', 'Jupiter, 43 Minuten', 'Saturn, 1 h 20', 'Neptun, 4 Stunden', 'Die Erde ist ein Punkt, 5 h 30', 'Jenseits'],
    skip: 'Überspringen',
    got: {
      where: 'Von einem Unbekannten am {date} gesendet. Entfernung von hier: {dist}.',
      whereOld: 'Entfernung dieses Signals von hier: {dist}.',
      historical: 'Gerade gibt es keine neue Nachricht von Unbekannten. Hier ist eine echte Übertragung aus der Geschichte der Raumfahrt.', source: 'Quelle',
      follow: 'Dein Signal verfolgen',
      again: 'Noch ein Signal senden', report: 'Diese Nachricht melden',
      ask: 'Diese Nachricht wird zur Prüfung geschickt.', yes: 'Melden', no: 'Abbrechen',
      done: 'Danke. Diese Nachricht wurde gemeldet.',
      emptyTitle: 'Dein Signal ist unterwegs.', empty: 'Du hast schon alle Nachrichten am Himmel empfangen. Komm später für eine neue wieder.'
    },
    mine: {
      title: 'Meine Signale', none: 'Du hast noch kein Signal gesendet.',
      warn: 'Diese Signale sind an diesen Browser gebunden. Wenn du seine Daten löschst, kannst du ihnen nicht mehr folgen.',
      sent: 'Gesendet am {date}', got0: 'Noch nicht empfangen', got: ['Einmal empfangen', '{n}-mal empfangen'], hidden: 'Ausgeblendet, wird geprüft',
      at: ['Verlässt die Erde', 'Jenseits des Mondes', 'Jenseits von Jupiter', 'Jenseits von Saturn', 'Jenseits von Neptun', 'Die Erde ist ein Punkt', 'Weiter entfernt als alles, was die Menschheit je gebaut hat']
    },
    err: {
      empty: 'Schreib zuerst eine Nachricht.', link: 'Links sind nicht erlaubt.', long: 'Die Nachricht ist zu lang.',
      limit: 'Zu viele Signale auf einmal. Versuch es in {t} noch einmal.', offline: 'Du bist offline. Deine Nachricht bleibt hier, bis das Netz zurück ist.',
      net: 'Das Signal wurde nicht gesendet. Prüfe deine Verbindung und versuch es noch einmal.', server: 'Das Signal wurde nicht gesendet. Versuch es gleich noch einmal.'
    },
    foot: { total: ['{n} Signal unterwegs', '{n} Signale unterwegs'], truth: 'Die Entfernungen werden mit Lichtgeschwindigkeit berechnet. Keine Antenne sendet diese Nachrichten.', privacy: 'Kein Konto, keine Cookies, kein Tracking.', code: 'Quellcode' },
    ly: '{n} Lichtjahre', units: [[1e12, '{n} Billionen Kilometer'], [1e9, '{n} Milliarden Kilometer'], [1e6, '{n} Millionen Kilometer'], [1, '{n} Kilometer']]
  },
  it: {
    name: 'Italiano',
    nav: { voyage: 'Il viaggio', mine: 'I miei segnali', lang: 'Lingua', sound: 'Audio' },
    home: {
      title: 'Invia un messaggio nello spazio.',
      lead: 'Viaggia alla velocità della luce. In cambio ricevi quello di uno sconosciuto.',
      label: 'Il tuo messaggio', send: 'Invia', sending: 'Invio…', left: ['{n} carattere rimasto', '{n} caratteri rimasti']
    },
    legs: [
      ['1,3 secondi', 'Il tuo segnale supera la Luna.', 'La Terra tramonta dietro l’orizzonte grigio e craterizzato della Luna.'],
      ['43 minuti', 'L’orbita di Giove, in media.', 'Giove e la sua Grande Macchia Rossa.'],
      ['1 h 20', 'Saturno, in controluce.', 'Saturno in controluce, con gli anelli illuminati da dietro.'],
      ['4 ore', 'Nettuno, l’ultimo pianeta.', 'Il disco blu di Nettuno.'],
      ['5 h 30', 'La Terra è ormai solo un punto.', 'La Terra, un punto pallido in un raggio di luce.'],
      ['Poco più di un giorno', 'Le tue parole sono più lontane di qualsiasi oggetto costruito dall’umanità.', 'Migliaia di galassie.']
    ],
    legCta: 'Invia un messaggio',
    trip: ['Partenza', 'La Luna, 1,3 secondi', 'Giove, 43 minuti', 'Saturno, 1 h 20', 'Nettuno, 4 ore', 'La Terra è un punto, 5 h 30', 'Oltre'],
    skip: 'Salta',
    got: {
      where: 'Inviato da uno sconosciuto il {date}. Si trova a {dist} da qui.',
      whereOld: 'Questo segnale si trova a {dist} da qui.',
      historical: 'Per ora nessun nuovo messaggio di uno sconosciuto: ecco una vera trasmissione della storia spaziale.', source: 'Fonte',
      follow: 'Segui il tuo segnale',
      again: 'Invia un altro segnale', report: 'Segnala questo messaggio',
      ask: 'Questo messaggio sarà inviato in revisione.', yes: 'Segnala', no: 'Annulla',
      done: 'Grazie. Il messaggio è stato segnalato.',
      emptyTitle: 'Il tuo segnale è partito.', empty: 'Hai già ricevuto tutti i messaggi del cielo. Torna più tardi per riceverne uno nuovo.'
    },
    mine: {
      title: 'I miei segnali', none: 'Non hai ancora inviato nessun segnale.',
      warn: 'Questi segnali sono legati a questo browser. Se ne cancelli i dati, non potrai più seguirli.',
      sent: 'Inviato il {date}', got0: 'Non ancora ricevuto', got: ['Ricevuto una volta', 'Ricevuto {n} volte'], hidden: 'Nascosto, in attesa di revisione',
      at: ['Sta lasciando la Terra', 'Oltre la Luna', 'Oltre Giove', 'Oltre Saturno', 'Oltre Nettuno', 'La Terra è un punto', 'Più lontano di qualsiasi oggetto costruito dall’umanità']
    },
    err: {
      empty: 'Scrivi prima un messaggio.', link: 'I link non sono ammessi.', long: 'Il messaggio è troppo lungo.',
      limit: 'Troppi segnali in una volta. Riprova tra {t}.', offline: 'Sei offline. Il tuo messaggio resta qui finché non torna la rete.',
      net: 'Il segnale non è partito. Controlla la connessione e riprova.', server: 'Il segnale non è partito. Riprova tra un momento.'
    },
    foot: { total: ['{n} segnale in viaggio', '{n} segnali in viaggio'], truth: 'Le distanze sono calcolate alla velocità della luce. Nessuna antenna trasmette questi messaggi.', privacy: 'Nessun account, nessun cookie, nessun tracciamento.', code: 'Codice sorgente' },
    ly: '{n} anni luce', units: [[1e9, '{n} miliardi di chilometri'], [1e6, '{n} milioni di chilometri'], [1, '{n} chilometri']]
  },
  pt: {
    name: 'Português',
    nav: { voyage: 'A viagem', mine: 'Meus sinais', lang: 'Idioma', sound: 'Som' },
    home: {
      title: 'Envie uma mensagem ao espaço.',
      lead: 'Ela viaja à velocidade da luz. Em troca, você recebe a de um desconhecido.',
      label: 'Sua mensagem', send: 'Enviar', sending: 'Enviando…', left: ['{n} caractere restante', '{n} caracteres restantes']
    },
    legs: [
      ['1,3 segundo', 'Seu sinal passa pela Lua.', 'A Terra se põe atrás do horizonte cinzento e cheio de crateras da Lua.'],
      ['43 minutos', 'A órbita de Júpiter, em média.', 'Júpiter e sua Grande Mancha Vermelha.'],
      ['1 h 20', 'Saturno, contra a luz.', 'Saturno contra a luz, com os anéis iluminados por trás.'],
      ['4 horas', 'Netuno, o último planeta.', 'O disco azul de Netuno.'],
      ['5 h 30', 'A Terra não passa de um ponto.', 'A Terra, um ponto pálido em um raio de luz.'],
      ['Pouco mais de um dia', 'Suas palavras estão mais longe do que qualquer objeto construído pela humanidade.', 'Milhares de galáxias.']
    ],
    legCta: 'Enviar uma mensagem',
    trip: ['Partida', 'A Lua, 1,3 segundo', 'Júpiter, 43 minutos', 'Saturno, 1 h 20', 'Netuno, 4 horas', 'A Terra é um ponto, 5 h 30', 'Além'],
    skip: 'Pular',
    got: {
      where: 'Enviada por um desconhecido em {date}. Está a {dist} daqui.',
      whereOld: 'Este sinal está a {dist} daqui.',
      historical: 'Nenhuma mensagem nova de um desconhecido por enquanto: aqui está uma transmissão real da história espacial.', source: 'Fonte',
      follow: 'Acompanhar seu sinal',
      again: 'Enviar outro sinal', report: 'Denunciar esta mensagem',
      ask: 'Esta mensagem será enviada para revisão.', yes: 'Denunciar', no: 'Cancelar',
      done: 'Obrigado. A mensagem foi denunciada.',
      emptyTitle: 'Seu sinal está a caminho.', empty: 'Você já recebeu todas as mensagens do céu. Volte mais tarde para receber uma nova.'
    },
    mine: {
      title: 'Meus sinais', none: 'Você ainda não enviou nenhum sinal.',
      warn: 'Estes sinais estão ligados a este navegador. Se você apagar os dados dele, não poderá mais acompanhá-los.',
      sent: 'Enviado em {date}', got0: 'Ainda não recebido', got: ['Recebido uma vez', 'Recebido {n} vezes'], hidden: 'Oculto, aguardando revisão',
      at: ['Saindo da Terra', 'Além da Lua', 'Além de Júpiter', 'Além de Saturno', 'Além de Netuno', 'A Terra é um ponto', 'Mais longe do que qualquer objeto construído pela humanidade']
    },
    err: {
      empty: 'Escreva primeiro uma mensagem.', link: 'Links não são permitidos.', long: 'A mensagem é longa demais.',
      limit: 'Sinais demais de uma vez. Tente de novo em {t}.', offline: 'Você está offline. Sua mensagem fica aqui até a rede voltar.',
      net: 'O sinal não partiu. Verifique sua conexão e tente de novo.', server: 'O sinal não partiu. Tente de novo em instantes.'
    },
    foot: { total: ['{n} sinal a caminho', '{n} sinais a caminho'], truth: 'As distâncias são calculadas à velocidade da luz. Nenhuma antena transmite estas mensagens.', privacy: 'Sem conta, sem cookies, sem rastreadores.', code: 'Código-fonte' },
    ly: '{n} anos-luz', units: [[1e12, '{n} trilhões de quilômetros'], [1e9, '{n} bilhões de quilômetros'], [1e6, '{n} milhões de quilômetros'], [1, '{n} quilômetros']]
  },
  ja: {
    name: '日本語',
    nav: { voyage: '旅路', mine: '自分の信号', lang: '言語', sound: '音' },
    home: {
      title: '宇宙へメッセージを送ろう。',
      lead: '光の速さで旅立ちます。引き換えに、見知らぬ誰かのメッセージが届きます。',
      label: 'メッセージ', send: '送信', sending: '送信中…', left: ['残り{n}文字', '残り{n}文字']
    },
    legs: [
      ['1.3秒', 'あなたの信号は月を越えます。', 'クレーターに覆われた灰色の月の地平線に沈む地球。'],
      ['43分', '木星の軌道（平均）。', '木星と大赤斑。'],
      ['1時間20分', '逆光の土星。', '背後から照らされ、環が輝く土星。'],
      ['4時間', '海王星、最後の惑星。', '海王星の青い円盤。'],
      ['5時間半', '地球はもう、ひとつの点です。', '光の筋の中に浮かぶ淡い点、地球。'],
      ['1日あまり', 'あなたの言葉は、人類がつくったどんなものよりも遠くにあります。', '何千もの銀河。']
    ],
    legCta: 'メッセージを送る',
    trip: ['出発', '月、1.3秒', '木星、43分', '土星、1時間20分', '海王星、4時間', '地球はひとつの点、5時間半', 'その先へ'],
    skip: 'スキップ',
    got: {
      where: '{date}に見知らぬ誰かが送信。いま、ここから{dist}の彼方にあります。',
      whereOld: 'この信号はいま、ここから{dist}の彼方にあります。',
      historical: 'いまは見知らぬ誰かからの新しいメッセージがありません。代わりに、宇宙開発の歴史に残る実際の通信をお届けします。', source: '出典',
      follow: '自分の信号を追う',
      again: 'もう一度信号を送る', report: 'このメッセージを報告',
      ask: 'このメッセージは確認に回されます。', yes: '報告する', no: 'キャンセル',
      done: 'ありがとうございます。報告を受け付けました。',
      emptyTitle: 'あなたの信号は旅立ちました。', empty: '空にあるメッセージはすべて受け取りました。新しいメッセージは、またあとで。'
    },
    mine: {
      title: '自分の信号', none: 'まだ信号を送っていません。',
      warn: 'これらの信号はこのブラウザに結びついています。ブラウザのデータを消去すると、追跡できなくなります。',
      sent: '{date}に送信', got0: 'まだ受信されていません', got: ['1回受信されました', '{n}回受信されました'], hidden: '非表示、確認待ち',
      at: ['地球を離れるところ', '月の先', '木星の先', '土星の先', '海王星の先', '地球はひとつの点', '人類がつくったどんなものよりも遠く']
    },
    err: {
      empty: 'まずメッセージを書いてください。', link: 'リンクは使えません。', long: 'メッセージが長すぎます。',
      limit: '送信が多すぎます。{t}後にもう一度お試しください。', offline: 'オフラインです。ネットワークが戻るまで、メッセージはここに残ります。',
      net: '信号を送れませんでした。接続を確認して、もう一度お試しください。', server: '信号を送れませんでした。少し待って、もう一度お試しください。'
    },
    foot: { total: ['{n}件の信号が旅の途中', '{n}件の信号が旅の途中'], truth: '距離は光の速さで計算しています。メッセージをアンテナから発信してはいません。', privacy: 'アカウントも、Cookieも、追跡もありません。', code: 'ソースコード' },
    ly: '{n}光年', units: [[1e12, '{n}兆キロメートル'], [1e8, '{n}億キロメートル'], [1e4, '{n}万キロメートル'], [1, '{n}キロメートル']]
  },
  zh: {
    name: '中文',
    nav: { voyage: '旅程', mine: '我的信号', lang: '语言', sound: '声音' },
    home: {
      title: '向太空发送一条消息。',
      lead: '它以光速启程。作为交换，你会收到一位陌生人的消息。',
      label: '你的消息', send: '发送', sending: '发送中…', left: ['还可输入 {n} 个字', '还可输入 {n} 个字']
    },
    legs: [
      ['1.3 秒', '你的信号越过月球。', '地球落向月球布满陨石坑的灰色地平线。'],
      ['43 分钟', '木星轨道（平均距离）。', '木星与大红斑。'],
      ['1 小时 20 分', '逆光中的土星。', '逆光中的土星，光环从背后被照亮。'],
      ['4 小时', '海王星，最后一颗行星。', '海王星的蓝色圆面。'],
      ['5 个半小时', '地球只剩一个小点。', '地球，一束光中的暗淡小点。'],
      ['一天多一点', '你的话语，比人类制造的任何物体都更遥远。', '成千上万的星系。']
    ],
    legCta: '发送消息',
    trip: ['启程', '月球，1.3 秒', '木星，43 分钟', '土星，1 小时 20 分', '海王星，4 小时', '地球只是一个点，5 个半小时', '更远处'],
    skip: '跳过',
    got: {
      where: '一位陌生人发送于{date}。它距离这里{dist}。',
      whereOld: '这个信号距离这里{dist}。',
      historical: '目前没有陌生人的新消息，这里是航天史上的一段真实通信。', source: '来源',
      follow: '追踪你的信号',
      again: '再发送一个信号', report: '举报这条消息',
      ask: '这条消息将送交审核。', yes: '举报', no: '取消',
      done: '谢谢。这条消息已被举报。',
      emptyTitle: '你的信号已经启程。', empty: '你已经收到了天空中的所有消息。稍后再来，接收新的消息。'
    },
    mine: {
      title: '我的信号', none: '你还没有发送过信号。',
      warn: '这些信号与此浏览器绑定。如果清除浏览器数据，你将无法再追踪它们。',
      sent: '发送于{date}', got0: '尚未被接收', got: ['已被接收 1 次', '已被接收 {n} 次'], hidden: '已隐藏，等待审核',
      at: ['正在离开地球', '越过月球', '越过木星', '越过土星', '越过海王星', '地球只是一个点', '比人类制造的任何物体都更遥远']
    },
    err: {
      empty: '请先写下一条消息。', link: '不允许包含链接。', long: '消息太长了。',
      limit: '发送过于频繁。请在 {t}后重试。', offline: '你已离线。网络恢复之前，消息会保留在这里。',
      net: '信号没有发出。请检查网络连接后重试。', server: '信号没有发出。请稍后重试。'
    },
    foot: { total: ['{n} 个信号正在途中', '{n} 个信号正在途中'], truth: '距离按光速计算得出。这些消息并没有通过天线发射。', privacy: '无需账号，没有 Cookie，没有追踪。', code: '源代码' },
    ly: '{n} 光年', units: [[1e12, '{n} 万亿公里'], [1e8, '{n} 亿公里'], [1e4, '{n} 万公里'], [1, '{n} 公里']]
  }
};
