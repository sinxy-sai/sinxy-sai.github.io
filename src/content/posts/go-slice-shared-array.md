---
title: 'Go 切片｜为什么 append 有时会影响原切片'
description: '用两次 append 区分共享底层数组、容量限制与实际的数据拷贝。'
pubDatetime: 2026-12-10T07:00:00+08:00
featured: false
draft: false
tags: [go, fundamentals]
---

`append` 会返回一个切片，但不保证返回值与原来使用不同的底层数组。判断这个例子只需要看追加后的长度是否超过容量。

## 同样的长度，不同的容量

```go
package main

import "fmt"

func main() {
    original := []int{10, 20, 30, 40}

    shared := original[:2]
    grown := append(shared, 99)
    fmt.Println(original, grown)

    limited := original[:2:2]
    detached := append(limited, 77)
    fmt.Println(original, detached)
}
```

运行 `go run main.go`，预期得到：

```text
[10 20 99 40] [10 20 99]
[10 20 99 40] [10 20 77]
```

`shared` 长度是 2，容量是 4。追加第 3 个元素时容量仍然够用，`append` 直接写进原数组的第三个位置。

`limited` 使用完整切片表达式 `original[low:high:max]`。这里容量被限制为 `max - low = 2`，因此同样追加一个元素就需要新的底层数组。

## 限制容量不等于复制

在追加之前，`limited[0] = 100` 仍会修改 `original[0]`。`[:2:2]` 只限制通过这个切片扩张的范围，不会让已有元素与原数组断开联系。需要立即得到独立数据时，应显式创建新切片并 `copy`，或使用 `slices.Clone` 创建浅拷贝。

参考 [Go Blog · Go Slices](https://go.dev/blog/slices-intro) 和 [Go 语言规范 · Slice expressions](https://go.dev/ref/spec#Slice_expressions)。
