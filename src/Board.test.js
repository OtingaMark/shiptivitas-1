import React from 'react';
import ReactDOM from 'react-dom';
import Board from './Board';

const ids = Array.from({ length: 20 }, (_, i) => String(i + 1));
let root, board, lanes;

beforeEach(() => {
  root = document.createElement('div');
  board = ReactDOM.render(<Board />, root);
  lanes = root.querySelectorAll('.Swimlane-dragColumn');
});

afterEach(() => {
  ReactDOM.unmountComponentAtNode(root);
});

function checkBoard(expected) {
  const statuses = ['backlog', 'in-progress', 'complete'];
  const colors = ['grey', 'blue', 'green'];
  ['backlog', 'inProgress', 'complete'].forEach((key, i) => {
    const clients = board.state.clients[key];
    expect(clients.map(client => client.id)).toEqual(expected[i]);
    const cards = Array.from(lanes[i].children);
    expect(cards.map(card => card.dataset.id)).toEqual(expected[i]);
    cards.forEach((card, j) => {
      expect(clients[j].status).toBe(statuses[i]);
      expect(card.dataset.status).toBe(statuses[i]);
      expect(card.classList.contains('Card-' + colors[i])).toBe(true);
    });
  });
}

function move(from, position, to, before) {
  const card = lanes[from].children[position];
  board.drake.emit('drag', card, lanes[from]);
  lanes[to].insertBefore(card, lanes[to].children[before] || null);
  board.drake.emit('drop', card, lanes[to], lanes[from], card.nextSibling);
}

it('starts with all requests in Backlog across three named columns', () => {
  const columns = root.querySelectorAll('.Swimlane-column');
  expect(Array.from(columns, column => column.querySelector('.Swimlane-title').textContent))
    .toEqual(['Backlog', 'In Progress', 'Complete']);
  expect(lanes).toHaveLength(3);
  checkBoard([ids, [], []]);
});

it('keeps state and DOM aligned through reorders and transfers', () => {
  move(0, 0, 0, 20);
  checkBoard([[...ids.slice(1), '1'], [], []]);
  move(0, 19, 0, 0);
  checkBoard([ids, [], []]);
  move(0, 0, 1);
  checkBoard([ids.slice(1), ['1'], []]);
  move(0, 0, 1, 0);
  checkBoard([ids.slice(2), ['2', '1'], []]);
  move(1, 1, 2);
  checkBoard([ids.slice(2), ['2'], ['1']]);
  move(2, 0, 0, 1);
  checkBoard([['3', '1', ...ids.slice(3)], ['2'], []]);
});
