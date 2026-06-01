// Vocabulary flip cards
for (const card of document.querySelectorAll('.vocab-card')) {
  card.addEventListener('click', () => card.classList.toggle('flipped'));
}

function initSortActivity(config) {
  const source = document.getElementById(config.sourceId);
  const checkBtn = document.getElementById(config.checkId);
  const resetBtn = document.getElementById(config.resetId);
  const feedback = document.getElementById(config.feedbackId);
  const zones = config.dropZoneIds.map(id => document.getElementById(id));

  let dragging = null;
  let selected = null;

  function allChips() {
    return source.closest('.activity-block').querySelectorAll('.sort-chip');
  }

  function updateCheckState() {
    checkBtn.disabled = source.querySelectorAll('.sort-chip').length > 0;
  }

  function clearSelection() {
    for (const chip of allChips()) chip.classList.remove('selected');
    selected = null;
  }

  function attachChip(chip) {
    chip.addEventListener('dragstart', e => {
      dragging = chip;
      chip.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
    });

    chip.addEventListener('dragend', () => {
      chip.classList.remove('dragging');
      dragging = null;
    });

    chip.addEventListener('click', e => {
      e.stopPropagation();
      if (chip.classList.contains('correct') || chip.classList.contains('incorrect')) return;
      if (selected === chip) {
        chip.classList.remove('selected');
        selected = null;
      } else {
        clearSelection();
        chip.classList.add('selected');
        selected = chip;
      }
    });
  }

  function attachZone(zone) {
    zone.addEventListener('dragover', e => {
      e.preventDefault();
      zone.classList.add('drag-over');
    });

    zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));

    zone.addEventListener('drop', e => {
      e.preventDefault();
      zone.classList.remove('drag-over');
      if (!dragging) return;
      zone.appendChild(dragging);
      updateCheckState();
    });

    zone.addEventListener('click', () => {
      if (!selected) return;
      zone.appendChild(selected);
      selected.classList.remove('selected');
      selected = null;
      updateCheckState();
    });
  }

  for (const chip of allChips()) attachChip(chip);
  for (const zone of [source, ...zones]) attachZone(zone);

  checkBtn.addEventListener('click', () => {
    const placed = [];
    for (const zone of zones) {
      for (const chip of zone.querySelectorAll('.sort-chip')) placed.push(chip);
    }

    let correct = 0;
    for (const chip of placed) {
      const targetType = chip.parentElement.closest('.sort-target')?.dataset.target || '';
      const ok = chip.dataset.answer === targetType;
      chip.classList.toggle('correct', ok);
      chip.classList.toggle('incorrect', !ok);
      if (ok) correct += 1;
    }

    const total = placed.length;
    if (correct === total) {
      feedback.textContent = 'All correct. Nice work.';
      feedback.className = 'activity-feedback success';
    } else {
      feedback.textContent = `${correct} of ${total} correct. Reposition the highlighted chips and check again.`;
      feedback.className = 'activity-feedback partial';
    }
  });

  resetBtn.addEventListener('click', () => {
    for (const chip of allChips()) {
      chip.classList.remove('correct', 'incorrect', 'selected');
      source.appendChild(chip);
    }
    clearSelection();
    feedback.textContent = '';
    feedback.className = 'activity-feedback';
    checkBtn.disabled = true;
  });

  updateCheckState();
}

function initChoiceQuiz(sectionId, answers, explanations, feedbackId) {
  const section = document.getElementById(sectionId);
  const cards = section.querySelectorAll('.quiz-card');
  const summary = document.getElementById(feedbackId);
  let answeredCount = 0;
  let score = 0;

  for (const card of cards) {
    const id = parseInt(card.dataset.id, 10);
    const buttons = card.querySelectorAll('.choice-btn');
    const slot = card.querySelector('.scenario-feedback');

    for (const button of buttons) {
      button.addEventListener('click', () => {
        if (button.disabled) return;

        for (const b of buttons) b.disabled = true;

        const isCorrect = button.dataset.choice === answers[id];
        button.classList.add(isCorrect ? 'correct' : 'wrong');
        if (isCorrect) score += 1;

        if (!isCorrect) {
          for (const b of buttons) {
            if (b.dataset.choice === answers[id]) b.classList.add('correct');
          }
        }

        slot.textContent = explanations[id];
        answeredCount += 1;

        if (answeredCount === cards.length) {
          const total = cards.length;
          summary.textContent = `You got ${score} of ${total} correct.`;
          summary.className = score === total ? 'activity-feedback success' : 'activity-feedback partial';
        }
      });
    }
  }
}

function initDebugQuiz() {
  const answers = ['logic', 'syntax', 'logic', 'syntax'];
  const explanations = [
    'Logic error: the program runs, but the behavior is wrong.',
    'Syntax error: missing symbols stop the code from running.',
    'Logic error: the result is wrong even though code executes.',
    'Syntax error: misspelled command name cannot be interpreted.'
  ];

  const cards = document.querySelectorAll('#debug-activity .debug-scenario');
  const summary = document.getElementById('debug-feedback');
  let answeredCount = 0;
  let score = 0;

  for (const card of cards) {
    const id = parseInt(card.dataset.id, 10);
    const buttons = card.querySelectorAll('.bug-choice');
    const slot = card.querySelector('.scenario-feedback');

    for (const button of buttons) {
      button.addEventListener('click', () => {
        if (button.disabled) return;

        for (const b of buttons) b.disabled = true;

        const isCorrect = button.dataset.choice === answers[id];
        button.classList.add(isCorrect ? 'correct' : 'wrong');
        if (isCorrect) score += 1;

        if (!isCorrect) {
          for (const b of buttons) {
            if (b.dataset.choice === answers[id]) b.classList.add('correct');
          }
        }

        slot.textContent = explanations[id];
        answeredCount += 1;

        if (answeredCount === cards.length) {
          const total = cards.length;
          summary.textContent = `You got ${score} of ${total} correct.`;
          summary.className = score === total ? 'activity-feedback success' : 'activity-feedback partial';
        }
      });
    }
  }
}

initSortActivity({
  sourceId: 'digital-source',
  dropZoneIds: ['digital-pixel', 'digital-ppi', 'digital-point'],
  checkId: 'digital-check',
  resetId: 'digital-reset',
  feedbackId: 'digital-feedback',
  targetMap: {
    pixel: 'pixel',
    ppi: 'ppi',
    point: 'point'
  }
});

initSortActivity({
  sourceId: 'problem-source',
  dropZoneIds: ['problem-definition', 'problem-decomposition', 'problem-brainstorm'],
  checkId: 'problem-check',
  resetId: 'problem-reset',
  feedbackId: 'problem-feedback',
  targetMap: {
    definition: 'definition',
    decomposition: 'decomposition',
    brainstorm: 'brainstorm'
  }
});

initChoiceQuiz(
  'coordinate-quiz',
  ['b', 'a', 'c'],
  [
    'Correct: positive x moves right, negative y moves down.',
    'Correct: points on the y-axis always have x = 0.',
    'Correct: lower-left means both x and y are negative.'
  ],
  'coordinate-feedback'
);

initChoiceQuiz(
  'movement-quiz',
  ['b', 'a', 'c'],
  [
    'Correct: after pen_up, the sprite glides to (0, -100) and stays there.',
    'Correct: pen_up stops drawing but does not stop movement.',
    'Correct: pen_width controls line thickness.'
  ],
  'movement-feedback'
);

initChoiceQuiz(
  'review-quiz',
  ['a', 'b', 'b'],
  [
    'Correct: the final glide command sets the sprite to (0, -100).',
    'Correct: pen_up ends visible line drawing.',
    'Correct: that change still runs, but produces a wrong path, so it is a logic error.'
  ],
  'review-feedback'
);

initDebugQuiz();
