(() => {
  'use strict';

  const SORTED_ARRAY = [3, 8, 12, 17, 23, 31, 38, 42, 56];
  const TARGET = 31;

  /**
   * Computes each state of binary search on a sorted array for a target value.
   * Step 0 is the initial state before any comparison; subsequent steps capture
   * each midpoint inspection until the target is located or the range is empty.
   */
  function computeBinarySearchTrace(nums, target) {
    const steps = [
      {
        stepNumber: 0,
        low: 0,
        high: nums.length - 1,
        mid: null,
        status: 'ready',
        explanation: `Ready to search indices 0–${nums.length - 1} for ${target}. Select Next step to inspect the first midpoint.`
      }
    ];

    let low = 0;
    let high = nums.length - 1;
    let comparison = 0;

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const value = nums[mid];
      comparison += 1;

      if (value === target) {
        steps.push({
          stepNumber: comparison,
          low,
          high,
          mid,
          status: 'found',
          explanation: `Comparison ${comparison}: midpoint index ${mid} holds ${value}, matching target ${target}.`
        });
        break;
      }

      if (value < target) {
        const nextLow = mid + 1;
        steps.push({
          stepNumber: comparison,
          low,
          high,
          mid,
          status: 'too-low',
          explanation: `Comparison ${comparison}: midpoint index ${mid} holds ${value} (< ${target}), so the next step narrows to indices ${nextLow}–${high}.`
        });
        low = nextLow;
      } else {
        const nextHigh = mid - 1;
        steps.push({
          stepNumber: comparison,
          low,
          high,
          mid,
          status: 'too-high',
          explanation: `Comparison ${comparison}: midpoint index ${mid} holds ${value} (> ${target}), so the next step narrows to indices ${low}–${nextHigh}.`
        });
        high = nextHigh;
      }
    }

    return steps;
  }

  const trace = computeBinarySearchTrace(SORTED_ARRAY, TARGET);
  const totalComparisons = trace.length - 1;

  const trackEl = document.getElementById('array-track');
  const rangeEl = document.getElementById('demo-range');
  const midpointEl = document.getElementById('demo-midpoint');
  const stepCountEl = document.getElementById('demo-step-count');
  const explanationEl = document.getElementById('demo-explanation');
  const nextBtn = document.getElementById('demo-next');
  const resetBtn = document.getElementById('demo-reset');

  if (!trackEl || !rangeEl || !midpointEl || !stepCountEl || !explanationEl || !nextBtn || !resetBtn) {
    return;
  }

  let currentIndex = 0;

  function describeCellRole(index, step) {
    if (index < step.low || index > step.high) {
      return { state: 'eliminated', label: 'out', ariaState: 'eliminated' };
    }

    if (step.mid === index) {
      if (step.status === 'found') {
        return { state: 'found', label: 'found', ariaState: 'current midpoint, target found' };
      }
      return { state: 'midpoint', label: 'mid', ariaState: 'current midpoint' };
    }

    if (index === step.low && index === step.high) {
      return { state: 'range', label: 'bound', ariaState: 'in active range, low and high bound' };
    }
    if (index === step.low) {
      return { state: 'range', label: 'low', ariaState: 'in active range, low bound' };
    }
    if (index === step.high) {
      return { state: 'range', label: 'high', ariaState: 'in active range, high bound' };
    }

    return { state: 'range', label: 'range', ariaState: 'in active range' };
  }

  function renderStep(stepIdx) {
    const step = trace[stepIdx];
    const cells = trackEl.querySelectorAll('.array-cell');

    cells.forEach((cell, idx) => {
      const value = SORTED_ARRAY[idx];
      const role = describeCellRole(idx, step);
      cell.dataset.state = role.state;
      cell.setAttribute('aria-label', `Index ${idx}, value ${value}, ${role.ariaState}`);

      const roleEl = cell.querySelector('.cell-role');
      if (roleEl) {
        roleEl.textContent = role.label;
      }

      if (step.mid === idx) {
        cell.setAttribute('aria-current', 'step');
      } else {
        cell.removeAttribute('aria-current');
      }
    });

    rangeEl.textContent =
      step.low === step.high
        ? `${step.low}–${step.high} (${SORTED_ARRAY[step.low]})`
        : `${step.low}–${step.high} (${SORTED_ARRAY[step.low]} to ${SORTED_ARRAY[step.high]})`;

    if (step.mid === null) {
      midpointEl.textContent = '—';
    } else if (step.status === 'found') {
      midpointEl.textContent = `idx ${step.mid} · ${SORTED_ARRAY[step.mid]} (found)`;
    } else {
      midpointEl.textContent = `idx ${step.mid} · ${SORTED_ARRAY[step.mid]}`;
    }

    stepCountEl.textContent = `${step.stepNumber} of ${totalComparisons}`;
    explanationEl.textContent = step.explanation;

    const isDone = step.status === 'found' || stepIdx >= trace.length - 1;
    nextBtn.disabled = isDone;
  }

  nextBtn.addEventListener('click', () => {
    if (currentIndex < trace.length - 1) {
      currentIndex += 1;
      renderStep(currentIndex);
    }
  });

  resetBtn.addEventListener('click', () => {
    currentIndex = 0;
    renderStep(currentIndex);
  });

  renderStep(currentIndex);
})();
