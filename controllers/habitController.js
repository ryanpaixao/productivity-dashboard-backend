import Habit from '../models/Habit.js';
import makeOwnedCrud from './ownedCrud.js';

const crud = makeOwnedCrud(Habit, ['title', 'completed', 'entryDate']);

export const getHabits = crud.list;
export const createHabit = crud.create;
export const updateHabit = crud.update;
export const toggleHabit = crud.toggle;
export const deleteHabit = crud.remove;
