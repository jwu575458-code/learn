# 华为数通实验 01：同一 VLAN 跨交换机通信

## 实验目标

让两台 PC 分别连接两台二层交换机，在同一 VLAN 10、同一 IP 网段内通信，理解 Access 端口与 Trunk 链路的作用。

## 拓扑与端口规划

```mermaid
flowchart LR
    PC1["🖥️ PC1<br/>192.168.10.11/24"]
    SW1["🔀 SW1<br/>二层交换机"]
    SW2["🔀 SW2<br/>二层交换机"]
    PC2["🖥️ PC2<br/>192.168.10.12/24"]

    PC1 ---|"GE0/0/1<br/>Access · VLAN 10"| SW1
    SW1 ===|"GE0/0/24 ↔ GE0/0/24<br/>Trunk · 放行 VLAN 10"| SW2
    SW2 ---|"GE0/0/1<br/>Access · VLAN 10"| PC2

    classDef pc fill:#e8f3ff,stroke:#2878c7,stroke-width:2px,color:#123
    classDef sw fill:#e8f8ef,stroke:#28965a,stroke-width:2px,color:#123
    class PC1,PC2 pc
    class SW1,SW2 sw
```

端口假设：PC1 接 SW1 的 `GE0/0/1`，PC2 接 SW2 的 `GE0/0/1`，交换机互联使用两端的 `GE0/0/24`。实际设备端口编号可能不同，配置前请按设备型号与连线调整。

## 配置 SW1

```text
<Huawei> system-view
[Huawei] sysname SW1
[SW1] vlan 10
[SW1-vlan10] quit
[SW1] interface GigabitEthernet 0/0/1
[SW1-GigabitEthernet0/0/1] port link-type access
[SW1-GigabitEthernet0/0/1] port default vlan 10
[SW1-GigabitEthernet0/0/1] quit
[SW1] interface GigabitEthernet 0/0/24
[SW1-GigabitEthernet0/0/24] port link-type trunk
[SW1-GigabitEthernet0/0/24] port trunk allow-pass vlan 10
[SW1-GigabitEthernet0/0/24] quit
```

## 配置 SW2

```text
<Huawei> system-view
[Huawei] sysname SW2
[SW2] vlan 10
[SW2-vlan10] quit
[SW2] interface GigabitEthernet 0/0/1
[SW2-GigabitEthernet0/0/1] port link-type access
[SW2-GigabitEthernet0/0/1] port default vlan 10
[SW2-GigabitEthernet0/0/1] quit
[SW2] interface GigabitEthernet 0/0/24
[SW2-GigabitEthernet0/0/24] port link-type trunk
[SW2-GigabitEthernet0/0/24] port trunk allow-pass vlan 10
[SW2-GigabitEthernet0/0/24] quit
```

## 命令要点

- `system-view`：进入系统视图。
- `vlan 10`：创建 VLAN 10。
- `port link-type access`：将终端接入口配置为 Access 模式。
- `port default vlan 10`：将 Access 端口划入 VLAN 10。
- `port link-type trunk`：将交换机互联口配置为 Trunk 模式。
- `port trunk allow-pass vlan 10`：允许 VLAN 10 的帧通过 Trunk 链路。

两台交换机上都需要创建 VLAN 10；Trunk 两端都要配置并放行 VLAN 10。

## PC 地址

- PC1：`192.168.10.11/24`
- PC2：`192.168.10.12/24`
- 默认网关：本实验不需要配置，因为两台 PC 位于同一 VLAN 和同一 IP 子网。

## 验证步骤与预期结果

1. 检查物理链路指示灯，确认 PC 与交换机、交换机之间链路正常。
2. 在交换机查看 VLAN 和端口状态：

   ```text
   display vlan 10
   display port vlan
   display interface GigabitEthernet 0/0/24
   ```

3. 从 PC1 ping `192.168.10.12`。预期收到应答；首次 ping 可能因 ARP 学习出现一次超时，可再测一次。

## 不通时的排查顺序

1. 核对两台 PC 的 IP 地址和掩码是否同网段且无重复。
2. 核对 PC 接入端口是否为 Access、PVID 是否为 VLAN 10。
3. 核对 VLAN 10 是否在两台交换机上都存在。
4. 核对交换机互联两端是否均为 Trunk，且均放行 VLAN 10。
5. 查看接口是否 Up、线缆与端口是否正确，并检查 PC 本机防火墙或 ICMP 限制。

## 适用范围说明

以上为常见华为 VRP 命令示例。具体命令、接口名称及特性可能随交换机型号和 VRP 版本变化；在真实设备上操作前，应核对对应型号的命令参考，并避免直接在生产链路上试配。