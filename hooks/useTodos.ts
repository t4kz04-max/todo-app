"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { readFromStorage, writeToStorage } from "@/lib/storage";
import { TODOS_STORAGE_KEY } from "@/lib/constants";
import { applyDailyReset } from "@/lib/resetLogic";
import * as todoRepository from "@/lib/todoRepository";
import type { Todo, TodoType } from "@/lib/types";

/**
 * settingsLoadedがtrueになるまでTODOの読み込み・リセット判定を待つことで、
 * 設定(resetTime)の読み込み完了前にデフォルト値でリセット判定してしまう
 * 競合を防いでいる。
 */
export function useTodos(resetTime: string, settingsLoaded: boolean) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const resetTimeRef = useRef(resetTime);
  useEffect(() => {
    resetTimeRef.current = resetTime;
  }, [resetTime]);

  useEffect(() => {
    if (!settingsLoaded || isLoaded) return;
    const stored = readFromStorage<Todo[]>(TODOS_STORAGE_KEY, []);
    const withOrder = todoRepository.ensureOrder(stored);
    setTodos(applyDailyReset(withOrder, new Date(), resetTimeRef.current));
    setIsLoaded(true);
  }, [settingsLoaded, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    writeToStorage(TODOS_STORAGE_KEY, todos);
  }, [todos, isLoaded]);

  const runReset = useCallback(() => {
    setTodos((prev) => applyDailyReset(prev, new Date(), resetTimeRef.current));
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        runReset();
      }
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [isLoaded, runReset]);

  const addTodo = useCallback((title: string, type: TodoType) => {
    setTodos((prev) => todoRepository.createTodo(prev, title, type, new Date()));
  }, []);

  const editTodo = useCallback((id: string, title: string, type: TodoType) => {
    setTodos((prev) => todoRepository.updateTodo(prev, id, title, type, new Date()));
  }, []);

  const removeTodo = useCallback((id: string) => {
    setTodos((prev) => todoRepository.deleteTodo(prev, id));
  }, []);

  const completeTodo = useCallback((id: string) => {
    setTodos((prev) => todoRepository.completeTodo(prev, id, new Date()));
  }, []);

  const uncompleteTodo = useCallback((id: string) => {
    setTodos((prev) => todoRepository.uncompleteTodo(prev, id, new Date()));
  }, []);

  const clearCompleted = useCallback(() => {
    setTodos((prev) => todoRepository.deleteCompletedOnceTodos(prev));
  }, []);

  const reorderTodos = useCallback((orderedIds: string[]) => {
    setTodos((prev) => todoRepository.reorderTodos(prev, orderedIds));
  }, []);

  return {
    todos,
    isLoaded,
    addTodo,
    editTodo,
    removeTodo,
    completeTodo,
    uncompleteTodo,
    clearCompleted,
    reorderTodos,
  };
}
