---
title: 'Vue 3 源码笔记 01｜一次属性读写如何触发更新'
description: '从一次可复现的 reactive 和 effect 实验出发，沿着代理读写、依赖登记和通知找到 Vue 的响应式入口。'
pubDatetime: 2026-12-10T08:00:00+08:00
featured: true
draft: false
tags: [vue, reactivity, source-reading]
---

同一个对象有两个字段。一个副作用只读其中一个，为什么写另一个字段不会让它重跑？先做实验，再用源码解释结果。

## 最小实验

在临时目录安装 `npm install @vue/reactivity@3.5.13`，保存为 `demo.mjs`，再运行 `node demo.mjs`。

```js
import { effect, reactive } from '@vue/reactivity';

const state = reactive({ count: 0, label: 'before' });
effect(() => console.log(`count=${state.count}`));

state.label = 'after';
state.count = 1;
state.count = 1;
```

预期只打印 `count=0` 和 `count=1`。第一次来自 `effect` 的初次执行。更新 `label` 没有相关订阅，重复写入 `1` 也没有触发新的值变更通知。

## 读时登记，写时通知

1. `reactive` 返回代理。副作用第一次执行时读取 `state.count`，代理的 `get` 调用 `track`。
2. `track` 把当前副作用登记为原始对象 `count` 键对应依赖的订阅者。依赖是按原始对象和属性键索引的，因此 `label` 与 `count` 通常不共享这条订阅。
3. 代理的 `set` 写入新值。对于这里已有的普通属性，值变化时触发 `SET` 通知，`trigger` 找到 `count` 对应的依赖。
4. 本例没有为 `effect` 提供自定义调度器，它会在这次写操作的同步调用链中重新执行。组件的渲染更新还有自己的调度机制，不能直接从本例推出 DOM 更新时机。

## 对照源码

用同一个版本定位实现，比跟着 `main` 分支找函数更容易复现。本篇固定为 `v3.5.13`。

- [baseHandlers.ts](https://github.com/vuejs/core/blob/v3.5.13/packages/reactivity/src/baseHandlers.ts) 里的 `get` / `set` 用来确认代理在哪一步跟踪或触发。
- [dep.ts](https://github.com/vuejs/core/blob/v3.5.13/packages/reactivity/src/dep.ts) 里的 `track` / `trigger` 用来查看如何定位对象与属性的依赖。
- [effect.ts](https://github.com/vuejs/core/blob/v3.5.13/packages/reactivity/src/effect.ts) 里的 `ReactiveEffect` 用来追踪副作用执行、依赖清理与调度。
- [Vue 官方文档 · 深入响应式系统](https://cn.vuejs.org/guide/extras/reactivity-in-depth.html) 适合先建立概念模型。文档里的简化模型不等于源码里的数据结构。

## 下一步怎么读

把副作用改成 `state.enabled ? state.count : state.label`，再切换 `enabled`。先预测切换后改 `count` 是否还会重跑，再到 `effect.ts` 查找旧依赖何时被清理。
