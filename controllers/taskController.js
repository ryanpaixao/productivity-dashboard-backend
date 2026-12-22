import Task from '../models/Task.js';
import makeOwnedCrud from './ownedCrud.js';

const crud = makeOwnedCrud(Task, ['title', 'completed', 'entryDate']);

export const getTasks = crud.list;
export const createTask = crud.create;
export const updateTask = crud.update;
export const toggleTask = crud.toggle;
export const deleteTask = crud.remove;
