/**
 * ui/screens.js
 * Menaxheri i ekraneve DOM: shfaqje/fshehje me tranzicion, tingujt e UI-t
 * dhe ndihmësa për ndërtimin e kartave të zgjedhjes.
 */

import { Audio } from '../audio.js';
import { applyTranslations } from './i18n.js';

export class ScreenManager {
  constructor(rootSelector = '#ui') {
    this.root = document.querySelector(rootSelector);
    this.screens = new Map();
    this.current = null;
    this.root.querySelectorAll('.screen').forEach((el) => {
      this.screens.set(el.id.replace('screen-', ''), el);
    });
    this._bindSounds();
  }

  /** Tinguj për të gjithë butonat (hover/click). */
  _bindSounds() {
    this.root.addEventListener('mouseover', (e) => {
      if (e.target.closest('button, .card')) Audio.play('hover');
    });
    this.root.addEventListener('click', (e) => {
      if (e.target.closest('button, .card')) Audio.play('click');
    });
  }

  /**
   * Shfaq një ekran dhe fsheh të tjerët.
   * @param {string|null} name emri i ekranit ose null për asnjë (gjatë lojës)
   */
  show(name) {
    for (const [key, el] of this.screens) {
      const active = key === name;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-hidden', String(!active));
    }
    this.current = name;
    this.root.classList.toggle('is-transparent', name === null);
    this.root.style.pointerEvents = name === null ? 'none' : 'auto';
    if (name) applyTranslations(this.screens.get(name));
  }

  /** Fsheh çdo ekran (gjatë lojës). */
  hideAll() { this.show(null); }

  /** Element i një ekrani. */
  get(name) { return this.screens.get(name); }

  /** A është aktiv një ekran. */
  isActive(name) { return this.current === name; }
}

/**
 * Krijon një kartë zgjedhjeje (personazh, ekip, top, stadium…).
 * @param {object} options {id, title, subtitle, image, colors}
 * @returns {HTMLElement}
 */
export function createCard({ id, title, subtitle = '', image = null, color = null, icon = null }) {
  const card = document.createElement('button');
  card.className = 'card';
  card.dataset.id = id;
  card.type = 'button';

  if (image) {
    const holder = document.createElement('div');
    holder.className = 'card-art';
    image.classList.add('card-canvas');
    holder.appendChild(image);
    card.appendChild(holder);
  } else if (icon) {
    const span = document.createElement('div');
    span.className = 'card-icon';
    span.textContent = icon;
    card.appendChild(span);
  }

  const label = document.createElement('div');
  label.className = 'card-label';
  label.textContent = title;
  card.appendChild(label);

  if (subtitle) {
    const sub = document.createElement('div');
    sub.className = 'card-sub';
    sub.textContent = subtitle;
    card.appendChild(sub);
  }

  if (color) card.style.setProperty('--card-accent', color);
  return card;
}

/**
 * Lidh një grup kartash si zgjedhje e vetme (radio).
 * @param {HTMLElement} container
 * @param {string} selectedId
 * @param {(id:string)=>void} onSelect
 */
export function bindCardGroup(container, selectedId, onSelect) {
  const update = (id) => {
    container.querySelectorAll('.card').forEach((c) => {
      c.classList.toggle('is-selected', c.dataset.id === id);
    });
  };
  update(selectedId);
  container.addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if (!card || !container.contains(card)) return;
    update(card.dataset.id);
    onSelect(card.dataset.id);
  });
  return update;
}

/** Kopjon një canvas në një element të ri (canvas-i mund të përdoret vetëm një herë në DOM). */
export function cloneCanvas(source, size = null) {
  const copy = document.createElement('canvas');
  copy.width = size || source.width;
  copy.height = size || source.height;
  const ctx = copy.getContext('2d');
  ctx.drawImage(source, 0, 0, copy.width, copy.height);
  return copy;
}
