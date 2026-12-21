---
description: 在 biliup 中录制 TwitCasting 直播：画质档位、密码房、弹幕录制开关与登录 Cookie 等配置说明。
---

# TwitCasting 直播录制

::: info
* 直播间链接格式：`https://twitcasting.tv/用户名`（用户名为频道名）。
* 支持**弹幕录制**与**密码房**录制。
* 可配置登录信息以获取更稳定的直播流。
:::


::: tip
* 支持通过 **Yaml 源文件**添加 TwitCasting 直播源，详见[开发者选项](/guide/config/developer-options.html)。
:::


----

## 画质（twitcasting_quality）

* 选择录制画质：`high` / `medium` / `low`。

## 弹幕录制（twitcasting_danmaku）

* 开启后录制 TwitCasting 弹幕（WebSocket JSON 协议），弹幕输出为 B站兼容的 XML 格式。默认关闭。

## 密码房（twitcasting_password）

* 填写密码房访问密码，用于录制设置了密码的直播间。

## 登录信息（user.twitcasting_cookie）

* 填写 TwitCasting Cookie，用于登录态录制。可在[登录方式详解](/guide/config/login.html)中了解网页 Cookie 文件登录。

----

## 相关链接

* [登录方式详解](/guide/config/login.html)
* [全局设置](/guide/config/global-config.html)
* [各平台设置](/guide/config/live-config.html)
* [开发者选项](/guide/config/developer-options.html)
