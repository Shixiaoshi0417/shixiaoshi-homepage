---
title: NekoKEM · 文件加密实验
published: 2026-11-03
publishedAt: 2026-11-03T14:00:00+08:00
updated: 2026-12-27
description: "实验性跨平台文件加密工具，结合 X448 与 ML-KEM-1024 做后量子混合加密，默认附带发送方签名，现已支持 iOS。"
category: 密码学
tags: ["Cryptography", "Post-quantum"]
pinned: true
draft: false
comment: false
---

NekoKEM 是一个用来学习 OpenSSL EVP API 的实验性文件加密工具。它把 X448 与 ML-KEM-1024 结合起来，一个文件最多可以加密给 64 位接收方，提供 Android、iOS、Windows、macOS 和 Linux 版本，桌面系统另有命令行。

项目没有自行实现密码算法，全部来自 OpenSSL。加密、解密之外，也在继续完善密钥保护、文件格式检查和跨平台测试。

## 11 月以来的变化

- **5.0**：加密的文件默认附带 Ed448 + ML-DSA-87 签名，解密时能确认文件来自谁、有没有被改动。
- **5.1**：重写桌面端，Windows 和 Linux 换成 Compose，macOS 换成 SwiftUI；公钥指纹可以用二维码核对。
- **5.2**：解密时还原原来的文件名；在 Android 14 以上和 macOS 上，私钥密码可以存进系统的密码管理器。
- **6.0**：私钥改用带密钥承诺的新格式，一个私钥文件只能被一个口令打开；新增 Windows 安装程序、AppImage 和 Flatpak。
- **6.1**：新增 iOS / iPadOS 版，平板和 iPad 适配宽屏。IPA 没有签名，需要用自签工具安装。

从 5.2 或更早版本升级前，先备份公钥、私钥和口令。6.x 第一次解锁会把本机私钥改写成新格式，5.2 及更早版本就打不开了；要退回去，得先在 6.x 里导出一份旧格式的私钥。

## 使用前要知道

它仍是实验性项目，没有经过独立的专业安全审计，不适合用来保护重要或敏感数据。下载、使用方法与当前限制以仓库说明为准。

[查看源码](https://github.com/Shixiaoshi0417/NekoKEM) · [发布版本](https://github.com/Shixiaoshi0417/NekoKEM/releases)
