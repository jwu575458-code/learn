# QEMU ARM 虚拟机的创建过程

在 Windows 10 x64 上把 QEMU 11.2.0 安装到 `C:\ruanjian\qemu`，再用桌面上的银河麒麟 V10 ARM64 光盘启动一台新虚拟机。目标是看到麒麟的图形安装界面，并在安装后从虚拟硬盘登录桌面。

**第一次做**，按第 1 至 6 节顺序操作。**这台电脑已经装好了 QEMU 和麒麟**，日常开机直接看[第 7 节](#7-以后从虚拟硬盘开机)，不要重新创建磁盘。想留着原系统再装一台，按第 3 节换一个目录。

## 1. 下载 Windows 版 QEMU，安装到指定目录

在 Windows 开始菜单搜索 **PowerShell**，打开 Windows PowerShell 或 PowerShell 7。下面用 PowerShell 命令，不要粘贴到 CMD 或麒麟终端。每次复制一个完整命令框，等它执行完，核对结果再继续。**遇到红色报错、校验值不同或文件缺失，停在当前步骤。** 第 1 至 5 节尽量用同一个窗口，以便保留变量。

读命令时，`$名称` 表示变量，`=` 把右边的值保存到左边。竖线 `|` 把前一条命令的结果交给后一条处理。`Format-List` 按字段逐行展示，`Format-Table` 排成表格，`Select-Object` 只保留指定字段。`-LiteralPath` 按原样读取文件路径。

### 1.1 选对安装包

1. 打开 [QEMU 官网下载页](https://www.qemu.org/download/)，选 **Windows**，进入 Stefan Weil 提供的 [64 位 Windows 安装包目录](https://qemu.weilnetz.de/w64/)。
2. 找到 `qemu-w64-setup-20261218.exe` 和同名的 `.sha512` 文件。它们对应本次用过的 **11.2.0**。若首页不再列出，进入 [2026 年归档](https://qemu.weilnetz.de/w64/2026/)。下面的命令直接从归档下载，无需再手动下载一遍。
3. 安装包按**运行 QEMU 的电脑**选择。这台电脑是 Intel Core i7-8700，运行 64 位 Windows，因此选 `w64`。要模拟的**麒麟系统**是 ARM64，所以装完以后运行 `qemu-system-aarch64.exe`。

### 1.2 下载并校验

下面把文件放进 Windows 的临时目录。`$env:TEMP` 是当前用户的临时目录，`Join-Path` 把目录和文件名拼成完整路径。`Invoke-WebRequest` 下载文件，`-OutFile` 指定保存位置，`-UseBasicParsing` 兼顾 Windows PowerShell 5.1。

```powershell
$base = 'https://qemu.weilnetz.de/w64/2026'
$setup = Join-Path $env:TEMP 'qemu-w64-setup-20261218.exe'
$check = Join-Path $env:TEMP 'qemu-w64-setup-20261218.sha512'
Invoke-WebRequest -UseBasicParsing -Uri "$base/qemu-w64-setup-20261218.exe" -OutFile $setup -ErrorAction Stop
Invoke-WebRequest -UseBasicParsing -Uri "$base/qemu-w64-setup-20261218.sha512" -OutFile $check -ErrorAction Stop
```

下载完成后，检查文件大小、发布方给出的 SHA-512 和本机算出的 SHA-512。

```powershell
Get-Item -LiteralPath $setup | Format-List FullName,Length
$expected = ((Get-Content -LiteralPath $check -Raw).Trim() -split '\s+')[0]
$actual = (Get-FileHash -LiteralPath $setup -Algorithm SHA512).Hash
$expected
$actual
$actual -eq $expected
Get-AuthenticodeSignature -FilePath $setup | Format-List Status,StatusMessage
```

- 本次文件大小为 **199224856 字节**。校验文件里还有文件名，`-split '\s+'` 按空白分隔，`[0]` 只取第一段。先保存校验文件再读取，可以避免把下载响应里的字节数组误当成字符串。
- `-eq` 对字符串作不区分大小写的比较。必须看到 **True**，并核对本次实测值。仅文件名相同或大小相同都不够。

```text
CE9E978CCF715A9CB987C7097CE7E99EB60567AF771672EB215895943E89E3E0FA86DAFA21394CD4DCFCB9B3F796515C43DAA3DD1BEF8983917BCC0466A6D2C8
```

**签名情况**　本机 `Get-AuthenticodeSignature` 返回 `UnknownError`，消息提示证书不在有效期内。[构建发布页](https://qemu.weilnetz.de/w64/)也说明了签名证书过期的问题。上述哈希能检查文件与发布值是否一致，不能证明签名有效。如果来源不明、出现其他签名异常或单位要求签名有效，请停止安装，使用获准的安装包。无需关闭 Windows 安全防护。

### 1.3 把程序装到 C:\ruanjian\qemu

![安装命令示意图，标出静默开关、目标路径以及程序与虚拟机文件的区别](assets/qemu-arm/install.svg)

先检查目录。`Test-Path` 返回 `True` 代表已经存在。已经装过的电脑直接去第 2 节确认版本，别覆盖原安装。

```powershell
Test-Path -LiteralPath 'C:\ruanjian\qemu'
```

全新安装时，确认上面的结果为 `False`、校验通过且接受该来源后，执行本次实际使用的静默安装命令。Windows 若弹出权限提示，请核对文件路径和来源。

```powershell
if ((Get-FileHash -LiteralPath $setup -Algorithm SHA512 -ErrorAction Stop).Hash -ne 'CE9E978CCF715A9CB987C7097CE7E99EB60567AF771672EB215895943E89E3E0FA86DAFA21394CD4DCFCB9B3F796515C43DAA3DD1BEF8983917BCC0466A6D2C8') {
    throw '安装包与本次实测值不同，已停止'
} elseif (Test-Path -LiteralPath 'C:\ruanjian\qemu') {
    throw '安装目录已存在，请先检查版本'
} else {
    $p = Start-Process -FilePath $setup -ArgumentList '/S','/D=C:\ruanjian\qemu' -Wait -PassThru
    $p.ExitCode
}
```

**本次返回值为 `0`。** 静默安装期间可能看不到进度条。等命令返回后，再核对第 2 节的实际文件。

| 命令或参数 | 作用 |
|---|---|
| `if`、`elseif`、`throw` | 复现时加的保护。哈希不符或目录已存在就停止，只有 `else` 内的命令会启动安装器。 |
| `Start-Process -FilePath $setup` | 运行刚下载的 EXE。`$setup` 是安装包位置。 |
| `-ArgumentList '/S','/D=C:\ruanjian\qemu'` | 给安装器传两个参数。大写 `/S` 表示静默安装，**`/D=` 后面的绝对路径决定装到哪里**。 |
| `-Wait` | 等安装结束，避免文件还没写完就验收。 |
| `-PassThru`、`$p.ExitCode` | 让 PowerShell 返回进程对象，保存到 `$p`，然后读取退出码。 |

按 [NSIS 安装器参数说明](https://nsis.sourceforge.io/Docs/Chapter3.html#installerusage)，`/D=...` 要放在传给安装器的最后。两侧单引号属于 PowerShell 字符串语法。`-Wait` 和 `-PassThru` 属于 PowerShell，不会传给安装器。改目录时还要同步修改后面命令中的 `$Q`。

## 2. 验收 QEMU、ARM64 固件和主机资源

```powershell
$Q = 'C:\ruanjian\qemu'
& "$Q\qemu-system-aarch64.exe" --version
& "$Q\qemu-img.exe" --version
Get-Item -LiteralPath "$Q\share\edk2-aarch64-code.fd","$Q\share\edk2-aarch64-vars.fd" | Format-Table Name,Length
Get-PSDrive C | Format-List Name,Free
Get-CimInstance Win32_OperatingSystem | Format-List Caption,OSArchitecture,FreePhysicalMemory
```

`&` 用来执行引号里的程序路径。直接用完整路径，无需改系统 PATH。`--version` 只输出版本，不会启动虚拟机。

| 验收项 | 本次看到的结果或判断方法 |
|---|---|
| ARM64 模拟器 | `QEMU emulator version 11.2.0 (v11.2.0-12142-g6a538989ad)` |
| 虚拟磁盘工具 | `qemu-img version 11.2.0 (v11.2.0-12142-g6a538989ad)` |
| `edk2-aarch64-code.fd` 和 `edk2-aarch64-vars.fd` | 两个文件各 `67108864` 字节，均在 `share` 下。 |
| C 盘 `Free` | 单位为字节。虚拟盘会随写入增长，建议为 60 GiB 虚拟盘以及宿主机日常操作留足空间。 |
| `FreePhysicalMemory` | 单位为 KiB。虚拟机分配 8 GiB，即 8388608 KiB，另外还要给 Windows 和 QEMU 留余量。内存紧张时请先关闭不需要的程序。 |

## 3. 核对 ISO，确定新虚拟机放在哪里

把下列文件原样放到 Windows 当前用户的桌面。文件名中有 **aarch64** 和 **arm64**。即使桌面另有麒麟 x86_64 镜像，也不要混用。

```powershell
$Q = 'C:\ruanjian\qemu'
$VM = 'C:\ruanjian\Kylin-ARM64'
$iso = Join-Path ([Environment]::GetFolderPath('DesktopDirectory')) 'Kylin-Server-10-aarch64-Release-Build01.04-lic-2021031009-arm64.iso'
Get-Item -LiteralPath $iso -ErrorAction Stop | Format-List FullName,Length
Get-FileHash -LiteralPath $iso -Algorithm SHA256 | Format-List Hash
Test-Path -LiteralPath $VM
```

`$Q` 存程序目录，`$VM` 存这台虚拟机，`$iso` 是安装光盘的完整路径。`GetFolderPath` 会查找实际桌面，避免写死 Windows 用户名。路径中可以有空格，尽量避免英文逗号，因为 QEMU 用逗号分隔设备参数。

| 本次 ISO | 实测值 |
|---|---|
| 字节数 | `4434755584` |
| SHA-256 | `7DECC0088F746F3A5E36F56DF80C3467B5DE79924CFE23CC64C46493027A4C67` |

这是对本机文件的记录，供检查是否用了同一张盘。若哈希不同，请先核对镜像来源和版本，后文的菜单和软件组可能不同。

**最后一个结果决定下一步。**

- `False` 表示目录尚未创建，可以执行第 4 节。
- `True` 表示目录已存在。要用原系统请跳至第 7 节。要另外做一台，把本节的 `$VM` 改成 `'C:\ruanjian\Kylin-ARM64-02'`，重新执行本节，确认返回 `False`。后续日常开机也用同一个新目录。

## 4. 创建 60 GiB 系统盘和独立 UEFI 变量文件

**仅在新建虚拟机时执行一次。** 以下命令只在目录不存在时创建文件。不要把 `qemu-img create` 单独拿去对已有磁盘执行，可能清空原系统。

```powershell
if (Test-Path -LiteralPath $VM) {
    throw '虚拟机目录已存在，未覆盖任何文件'
} else {
    New-Item -ItemType Directory -Path $VM -ErrorAction Stop | Out-Null
    Copy-Item -LiteralPath "$Q\share\edk2-aarch64-vars.fd" -Destination "$VM\vars.fd" -ErrorAction Stop
    & "$Q\qemu-img.exe" create -f qcow2 "$VM\kylin.qcow2" 60G
    if ($LASTEXITCODE -ne 0) { throw '虚拟磁盘创建失败' }
}
```

- `New-Item -ItemType Directory` 创建虚拟机目录。`-ErrorAction Stop` 让目录创建或复制失败时立即停止。`Out-Null` 省略新目录的列表输出。
- `Copy-Item` 将只用作模板的 UEFI 变量文件复制成这台机器的 `vars.fd`，供固件保存引导项等设置。后续启动继续用这份文件。固件代码直接从 QEMU 的 `share` 目录只读加载。
- `qemu-img create` 新建磁盘。`-f qcow2` 指定镜像格式，`60G` 指定客户机能看到的容量。`$LASTEXITCODE` 是刚执行的外部程序的退出码，`-ne 0` 表示不为零。

在启动前检查文件和容量。虚拟机运行期间不要对正在写入的磁盘做离线检查。

```powershell
Get-ChildItem -LiteralPath $VM | Format-Table Name,Length
& "$Q\qemu-img.exe" info "$VM\kylin.qcow2"
```

应有 `vars.fd` 和 `kylin.qcow2`。本次临时空盘的 `info` 输出摘录如下。

```text
file format: qcow2
virtual size: 60 GiB (64424509440 bytes)
disk size: 193 KiB
```

`virtual size` 是虚拟容量，`disk size` 是当前占用。新盘只占几百 KiB 很正常，实际占用会随系统安装而增加。若中途失败，先查看目录中已有的文件；不要删除或重建能用的系统盘。

## 5. 挂载 ISO，启动图形安装界面

### 5.1 复制整段启动命令

沿用第 3 节的 `$Q`、`$VM` 和 `$iso`。换了 PowerShell 窗口就先重新执行第 3 节恢复变量，**已经创建过的磁盘跳过第 4 节**。若你已经在安装，不要再开第二个进程。

```powershell
$vmArgs = @(
    '-machine virt,gic-version=3'
    '-cpu cortex-a72'
    '-smp 4'
    '-m 8192'
    "-drive if=pflash,format=raw,readonly=on,file=`"$Q\share\edk2-aarch64-code.fd`""
    "-drive if=pflash,format=raw,file=`"$VM\vars.fd`""
    "-drive if=none,id=hd,format=qcow2,file=`"$VM\kylin.qcow2`""
    '-device virtio-blk-pci,drive=hd'
    '-device virtio-gpu-pci'
    '-device qemu-xhci'
    '-device usb-kbd'
    '-device usb-tablet'
    "-drive if=none,id=cd,media=cdrom,readonly=on,file=`"$iso`""
    '-device usb-storage,drive=cd,removable=on'
    '-boot menu=on'
    '-netdev user,id=net0'
    '-device virtio-net-pci,netdev=net0'
    '-name Kylin-ARM64'
)
$p = Start-Process -FilePath "$Q\qemu-system-aarch64.exe" -ArgumentList $vmArgs -PassThru
Start-Sleep -Seconds 3
Get-Process -Id $p.Id | Select-Object Id,ProcessName,Responding
```

`@(...)` 把参数按行放进数组，`Start-Process` 通过 `-ArgumentList` 把它们拼成一条命令。双引号内会展开变量，反引号加双引号会把路径两边的引号传给 QEMU，方便处理带空格的目录。复制时保留这些符号。这里没有 `-Wait`，因为虚拟机要一直运行。

`Start-Sleep -Seconds 3` 只等 3 秒再查进程。`Get-Process -Id $p.Id` 查看刚启动的进程，`Responding=True` 表示宿主机进程在响应。**判断安装器是否启动，要看 QEMU 窗口。** 进程号每次都会变。

### 5.2 看懂机器和设备参数

```mermaid
flowchart LR
    CODE["edk2-aarch64-code.fd<br/>只读固件"] --> EFI["ARM64 UEFI"]
    VAR["vars.fd<br/>每台独立"] <--> EFI
    ISO["桌面 ISO<br/>id=cd"] --> USB["usb-storage<br/>drive=cd"]
    DISK["kylin.qcow2<br/>id=hd"] <--> BLK["virtio-blk-pci<br/>drive=hd"]
    EFI --> ARM["virt 机器<br/>Cortex-A72 × 4 · 8 GiB"]
    USB --> ARM
    BLK <--> ARM
    ARM --> GPU["virtio-gpu-pci"] --> WIN["QEMU 图形窗口"]
    INPUT["USB 键盘、指针"] --> ARM
    ARM <--> NIC["virtio-net-pci"] <--> NET["用户态网络 net0"]
    style ARM fill:#143451,color:#fff,stroke:#143451
    style WIN fill:#d9f6ee,color:#075b50,stroke:#008574
```

**机器、处理器、内存**

| 实际参数 | 含义 |
|---|---|
| `qemu-system-aarch64.exe` | 模拟一整台 64 位 ARM 计算机。Intel 主机跨架构运行 ARM64，使用 QEMU 的 TCG 软件模拟，启动、解包和安装会比较慢。本次没有传 `-enable-kvm` 或 `-accel whpx`。 |
| `-machine virt,gic-version=3` | 选择 QEMU 的通用 ARM 虚拟开发板 `virt`，并使用第 3 版 ARM 通用中断控制器。它负责把设备中断送给虚拟 CPU。 |
| `-cpu cortex-a72` | 模拟支持 AArch64 的 Cortex-A72 处理器。 |
| `-smp 4` | 给麒麟提供 4 个虚拟 CPU。 |
| `-m 8192` | 分配 8192 MiB 内存，即 8 GiB。 |
| `-name Kylin-ARM64` | 让窗口显示 `QEMU (Kylin-ARM64)`，文件位置仍由 `file=` 决定。 |

**固件、系统盘、安装光盘**

| 实际参数 | 含义 |
|---|---|
| 第一条 `-drive if=pflash,format=raw,readonly=on` | 把 `edk2-aarch64-code.fd` 作为第一块闪存。`format=raw` 直接读取固件原始内容，`readonly=on` 保护共享代码。 |
| 第二条 `-drive if=pflash,format=raw` | 把 `$VM\vars.fd` 作为第二块可写闪存。保持先代码、后变量的顺序。 |
| `-drive if=none,id=hd,format=qcow2,file=...` | 打开系统盘文件，取名 `hd`。`if=none` 让 QEMU 暂时不自动接到某个控制器，下一行再指定设备。 |
| `-device virtio-blk-pci,drive=hd` | 把 `hd` 接成 VirtIO 块设备。麒麟安装程序通常把这块盘列为 `vda`，认盘还要核对 60 GiB 的容量。 |
| `-drive if=none,id=cd,media=cdrom,readonly=on,file=...` | 把桌面 ISO 作为只读光盘介质打开，取名 `cd`。 |
| `-device usb-storage,drive=cd,removable=on` | 把 `cd` 接到 USB 存储设备并标记为可移动介质。这是本次使用的光盘接法。 |
| `-boot menu=on` | 在固件支持时启用[交互式启动菜单](https://www.qemu.org/docs/master/system/invocation.html)，没有强制每次都从光盘启动。下图中的三项安装菜单由光盘里的 GRUB 提供。 |

**图形、输入、网络**

| 实际参数 | 含义 |
|---|---|
| `-device virtio-gpu-pci` | 给 ARM 虚拟机添加 VirtIO 显卡。QEMU 的 [virt 机器说明](https://www.qemu.org/docs/master/system/arm/virt.html)指出，这种机型默认没有启用显示设备。要复现本次窗口显示，保留这行，并且不要加 `-nographic` 或 `-display none`。 |
| `-device qemu-xhci` | 创建 USB 控制器，为键盘、指针设备和安装介质提供连接位置。 |
| `-device usb-kbd` | 添加 USB 键盘，以便在启动菜单按回车、在安装器中输入。 |
| `-device usb-tablet` | 添加绝对坐标指针设备，让虚拟机里的指针更容易跟随宿主机鼠标。 |
| `-netdev user,id=net0` | 创建名为 `net0` 的用户态网络后端，使用 QEMU 提供的网络服务。这次没有配置桥接或入站端口转发。 |
| `-device virtio-net-pci,netdev=net0` | 给麒麟添加 VirtIO 网卡，并接到上一行的 `net0`。 |

三个名字要前后配对。`id=hd` 对应 `drive=hd`，`id=cd` 对应 `drive=cd`，`id=net0` 对应 `netdev=net0`。它们只在这条启动命令里有效。

### 5.3 在窗口中选哪一项

![同一张 ARM64 光盘的实际 GRUB 菜单，第一行 Install Kylin Server-10 已经高亮](assets/qemu-arm/grub.png)

*同一张 ISO 的实际引导菜单。截图来自单独创建的 60 GiB 临时盘，配置为 4 个虚拟 CPU、8 GiB 内存。复测时用 QEMU 监控器直接截取虚拟显卡画面，因此没有 Windows 窗口边框。*

1. 点一下 QEMU 画面，把键盘焦点交给虚拟机。用方向键选第一行 **Install Kylin Server-10**，按 **Enter**。这张盘的 `EFI\BOOT\grub.cfg` 设置了默认第 1 项和 60 秒倒计时，倒计时结束会自动进入。
2. 第二行 `Test this media & install Kylin Server-10` 会先检查安装介质。第三行 `Troubleshooting -->` 提供排障入口，其中的基础图形模式会加 `nomodeset`。本次复现走第一项。
3. 本机复测按回车后，先后看到黑屏、深灰底、左上角闪动的光标和短暂黑屏，约 3 分钟后出现下图。耗时随主机负载变化，不能把 3 分钟当作超时标准。
4. 如果出现 `UEFI Shell` 或一直回到固件菜单，先核对第 3 节的 ISO 和第 5.1 节的 `qemu-xhci`、`id=cd`、`drive=cd`。只看到黑底的 GRUB 菜单时，尚未进入麒麟系统，不能据此判断桌面安装失败。

### 5.4 看到这张画面，就已进入图形安装器

![复测实拍的 Kylin Server-10 图形安装欢迎页，左侧中文，右侧简体中文（中国），右下角继续](assets/qemu-arm/welcome.png)

左栏选 **中文**，右栏选 **简体中文（中国）**，点右下角的 **继续(C)**。左栏下面的空白输入框用于搜索语言，可以留空。下一页查看安装源、软件选择和安装目的地。

这两张实机画面均取自同一次临时盘复测。为了在后台截图，复测额外使用了 `-display none -monitor stdio`，由 QEMU 监控器读取虚拟显卡画面。自己安装时直接复制第 5.1 节的命令，保留可交互的窗口。

## 6. 让装好的系统也能进图形桌面

**安装器能显示图形，只证明安装环境有图形输出。** 最终硬盘里有哪些桌面软件，还取决于“软件选择”。这一步值得在点“开始安装”前专门复核。

![软件选择示意，基本环境选择带 UKUI GUI 的服务器，附加项远程桌面客户端作用不同](assets/qemu-arm/desktop.svg)

*这是按本次 ISO 的 `repodata/…-comps.xml` 绘制的选项示意，真实界面可能有更多条目。其他版本的操作画面可参考 [H3C 银河麒麟 V10 SP1 安装指南图 2-5](https://www.h3c.com/cn/Service/Document_Software/Document_Center/Home/Server/00-Public/Installation/Installation_Manual/H3C_V10_SP1-2861/)。*

1. **安装源**　等待本地介质识别完成。如果正在读取软件元数据，等“软件选择”可点击再进入。
2. **软件选择**　想要 UKUI 时，在左侧“基本环境”选 **带 UKUI GUI 的服务器**（`Server with UKUI GUI`），点“完成”。回到摘要页，核对“软件选择”下方显示的名称。只勾右侧“远程桌面客户端”无法装齐本机桌面。
3. **安装目的地**　新装时只选择刚建的 **60 GiB** 虚拟盘，使用自动分区，点“完成”。若看到原来的分区、提示要回收已有系统空间或容量不符，先返回检查 `$VM` 和 `file=`，不要确认清盘。
4. **开始安装**　核对时区和键盘，处理摘要页的必填项。开始安装后按界面提示设置 Root 密码，并建议创建普通用户供桌面登录。不要把密码写进启动命令。
5. **完成并重启**　等待安装程序提示完成再重启。如果进入硬盘的系统菜单，正常启动即可。若又出现上图带 `Install` 的三项菜单，不要再次安装。在已完成安装并重启回光盘菜单的情况下退出该 QEMU 窗口，再按第 7 节启动。
6. **验收**　按提示完成首次设置，用普通用户登录。看到桌面面板且能打开文件管理器后，从麒麟正常关机，再用第 7 节冷启动一次，确认脱离 ISO 也能进入桌面。

这张盘同时提供了两种图形环境。根据镜像元数据，**带 GUI 的服务器** 对应 `gnome-desktop-environment`，包含 `gnome-desktop` 和 `x11`。**带 UKUI GUI 的服务器** 对应 `kylin-desktop-environment`，包含 `ukui-desktop` 和 `x11`。两者都不同于“最小安装”。当时没有记录最后一次安装时点选的基本环境，以上是以 UKUI 为目标的复现建议。

## 7. 以后从虚拟硬盘开机

先在麒麟中正常关机，等原 QEMU 进程退出。新开一个 PowerShell 窗口，复制下面整段。若建的是第二台，记得把 `$VM` 改成那台的实际目录。

```powershell
$Q = 'C:\ruanjian\qemu'
$VM = 'C:\ruanjian\Kylin-ARM64'
$vmArgs = @(
    '-machine virt,gic-version=3'
    '-cpu cortex-a72'
    '-smp 4'
    '-m 8192'
    "-drive if=pflash,format=raw,readonly=on,file=`"$Q\share\edk2-aarch64-code.fd`""
    "-drive if=pflash,format=raw,file=`"$VM\vars.fd`""
    "-drive if=none,id=hd,format=qcow2,file=`"$VM\kylin.qcow2`""
    '-device virtio-blk-pci,drive=hd'
    '-device virtio-gpu-pci'
    '-device qemu-xhci'
    '-device usb-kbd'
    '-device usb-tablet'
    '-boot menu=on'
    '-netdev user,id=net0'
    '-device virtio-net-pci,netdev=net0'
    '-name Kylin-ARM64'
)
$p = Start-Process -FilePath "$Q\qemu-system-aarch64.exe" -ArgumentList $vmArgs -PassThru
Start-Sleep -Seconds 3
Get-Process -Id $p.Id | Select-Object Id,ProcessName,Responding
```

这条命令由安装命令去掉 `id=cd` 和 `drive=cd` 两行得到，保留原系统盘、UEFI 变量、显卡和 USB 输入设备。**不用重新下载 ISO、重新复制 `vars.fd` 或再次执行 `create`。** 这是供后续使用的硬盘启动方式，本次已运行实例的原始命令仍挂载着 ISO。

## 8. 遇到问题，按现场画面检查

| 现象 | 先查什么 |
|---|---|
| `Start-Process` 之后找不到进程 | 在同一 PowerShell 里看 `$p.ExitCode`，核对第 2 至 4 节的文件、盘符和版本。进程已经退出时，可用下方前台命令看报错。 |
| 提示 `Failed to get "write" lock` 或文件被占用 | 先检查是否已有 QEMU 正在使用相同的 `kylin.qcow2` 或 `vars.fd`。回到原窗口操作，不要强行取消磁盘锁。 |
| `Gtk-WARNING` 中提到 `check-symbolic.svg` | 本机曾出现此警告，同时麒麟图形安装器仍显示“正在下载软件包”。它涉及 Windows 端 GTK 加载图标。先看安装进度和其他报错，无需仅凭这句重装。 |
| 图形安装正常，重启后只有 `login:` | 确认已从硬盘启动。登录后检查安装的软件组、默认目标、显示管理器和显卡，见下方。 |

**Windows 端查看已有进程与参数**，可以在新窗口执行。看到相同磁盘路径时，不要重复启动。

```powershell
Get-CimInstance Win32_Process -Filter "Name = 'qemu-system-aarch64.exe'" | Format-List ProcessId,CommandLine
```

**仅当刚才的启动进程已经退出**，在保留 `$vmArgs` 的原 PowerShell 窗口执行下面一行，把输出留在当前窗口。若启动成功，该命令会一直运行到虚拟机关机。

```powershell
Start-Process -FilePath "$Q\qemu-system-aarch64.exe" -ArgumentList $vmArgs -NoNewWindow -Wait
```

**麒麟端只读排查**，在虚拟机的 Linux 终端中执行。查看系统日志和安装记录可能需要管理员权限。只筛选软件组，别把包含密码散列的整个安装应答文件贴到公开场合。

```bash
uname -m
systemctl get-default
systemctl status display-manager --no-pager -l
journalctl -b -u display-manager --no-pager -n 50
lspci -nnk | grep -A 3 -Ei 'VGA|Display|3D controller'
rpm -q lightdm ukui-greeter xorg-x11-server
grep -E '^@.*(kylin-desktop|gnome-desktop|ukui-desktop|minimal)' /root/anaconda-ks.cfg
```

- `uname -m` 应显示 `aarch64`。`systemctl get-default` 显示 `graphical.target` 代表系统默认尝试启动图形环境。若为 `multi-user.target`，需要再查桌面组件和服务是否齐全。
- `systemctl status` 看服务是否 `active`、`failed` 或不存在。若它显示实际服务名如 `lightdm.service`，用 `journalctl -b -u lightdm.service --no-pager -n 50` 查本次开机日志。别名查询没有输出时也要查实际服务名。
- `lspci` 看虚拟显卡和驱动。`rpm -q` 核实这张盘中的几个相关包。GNOME 可能使用其他登录管理器，不能仅凭缺少 `ukui-greeter` 判断系统没有桌面。
- 最后一行尝试从安装记录确认当时的环境。记录缺失或没有匹配行时，不能断定选了最小安装。只有在桌面和登录管理器均已就绪、确认默认目标需要修改时，才考虑以管理员身份执行 `systemctl set-default graphical.target`。这条命令只修改默认启动目标，不会安装缺失的软件。

查日志时，`-b` 限定本次开机，`-u` 指定服务，`-n 50` 取最后 50 条，`--no-pager` 直接输出，`-l` 保留完整行。`lspci -nnk` 列出 PCI 设备名称、编号及内核驱动。`grep -A 3` 保留匹配行之后的三行，`-E` 允许用竖线匹配多个候选词，`-i` 忽略大小写。`rpm -q` 只查询已装软件包。

**本次能确认的范围**　实际运行参数来自已启动的 QEMU 进程，用户确认安装完成后能正常进入桌面。旧虚拟机缺少启动参数、软件选择记录和当次日志，无法确定之前只见字符界面的具体原因。保留本次完整参数并在安装前复核基本环境，便于以后对照复现。

## 9. 银河麒麟 ARM64 系统安装命令

**下面这段 PowerShell 命令用于在 QEMU 虚拟机里安装银河麒麟 V10 ARM64 系统。** QEMU 装到 `C:\ruanjian\qemu` 后，把下面命令中同名的 ISO 放在 Windows 桌面，整段复制到 PowerShell 执行即可，无需先运行前面的命令。

它会新建一台 4 核、8 GiB 内存、60 GiB 虚拟硬盘的机器并启动安装向导。为保留原虚拟机，新机放在 `C:\ruanjian\Kylin-ARM64-02`。该目录已存在时会停止。安装完成后，以后开机直接用第 10 节的命令。

```powershell
$Q = 'C:\ruanjian\qemu'
$VM = 'C:\ruanjian\Kylin-ARM64-02'
$iso = Join-Path ([Environment]::GetFolderPath('DesktopDirectory')) 'Kylin-Server-10-aarch64-Release-Build01.04-lic-2021031009-arm64.iso'

if (-not (Test-Path -LiteralPath $iso -PathType Leaf)) {
    throw "桌面上找不到镜像 $iso"
} elseif (Test-Path -LiteralPath $VM) {
    throw "目录已存在，请将变量 VM 改成新目录。未覆盖 $VM"
} else {
    Get-Item -LiteralPath "$Q\qemu-system-aarch64.exe","$Q\qemu-img.exe","$Q\share\edk2-aarch64-code.fd","$Q\share\edk2-aarch64-vars.fd" -ErrorAction Stop | Out-Null
    New-Item -ItemType Directory -Path $VM -ErrorAction Stop | Out-Null
    Copy-Item -LiteralPath "$Q\share\edk2-aarch64-vars.fd" -Destination "$VM\vars.fd" -ErrorAction Stop
    & "$Q\qemu-img.exe" create -f qcow2 "$VM\kylin.qcow2" 60G
    if ($LASTEXITCODE -ne 0) { throw '虚拟磁盘创建失败' }

    Start-Process -FilePath "$Q\qemu-system-aarch64.exe" -ArgumentList @(
        '-machine virt,gic-version=3 -cpu cortex-a72 -smp 4 -m 8192'
        "-drive if=pflash,format=raw,readonly=on,file=`"$Q\share\edk2-aarch64-code.fd`""
        "-drive if=pflash,format=raw,file=`"$VM\vars.fd`""
        "-drive if=none,id=hd,format=qcow2,file=`"$VM\kylin.qcow2`""
        '-device virtio-blk-pci,drive=hd -device virtio-gpu-pci'
        '-device qemu-xhci -device usb-kbd -device usb-tablet'
        "-drive if=none,id=cd,media=cdrom,readonly=on,file=`"$iso`""
        '-device usb-storage,drive=cd,removable=on -boot menu=on'
        '-netdev user,id=net0 -device virtio-net-pci,netdev=net0'
        '-name Kylin-ARM64-02'
    )
}
```

启动菜单选 **Install Kylin Server-10**，按 **Enter**。进入安装向导后，在“软件选择”中选 **带 UKUI GUI 的服务器**，再按提示完成安装。

## 10. 银河麒麟 ARM64 虚拟机启动命令（安装完成后）

**第 9 节用于安装，本节用于日常开机。** 确认虚拟机已关机、原 QEMU 窗口已退出，再把下面整段复制到 Windows PowerShell 执行。命令直接从已有的虚拟硬盘启动，无需 ISO，也不会重建磁盘。

- **第 9 节新装的虚拟机**用默认目录 `C:\ruanjian\Kylin-ARM64-02`，直接复制即可。
- **本机原来装好的虚拟机**只需把第二行改为 `$VM = 'C:\ruanjian\Kylin-ARM64'`。

```powershell
$Q = 'C:\ruanjian\qemu'
$VM = 'C:\ruanjian\Kylin-ARM64-02'

if ((Test-Path -LiteralPath "$VM\kylin.qcow2" -PathType Leaf) -and (Test-Path -LiteralPath "$VM\vars.fd" -PathType Leaf)) {
    Start-Process -FilePath "$Q\qemu-system-aarch64.exe" -ArgumentList @(
        '-machine virt,gic-version=3 -cpu cortex-a72 -smp 4 -m 8192'
        "-drive if=pflash,format=raw,readonly=on,file=`"$Q\share\edk2-aarch64-code.fd`""
        "-drive if=pflash,format=raw,file=`"$VM\vars.fd`""
        "-drive if=none,id=hd,format=qcow2,file=`"$VM\kylin.qcow2`""
        '-device virtio-blk-pci,drive=hd -device virtio-gpu-pci'
        '-device qemu-xhci -device usb-kbd -device usb-tablet'
        '-boot menu=on'
        '-netdev user,id=net0 -device virtio-net-pci,netdev=net0'
        "-name $(Split-Path -Leaf $VM)"
    )
} else {
    throw "在 $VM 中找不到完整的 kylin.qcow2 和 vars.fd，请核对虚拟机目录。"
}
```

## 11. 创建磁盘快照（关机后）

**已有“原始机器”，想恢复时直接看第 12 节。** 本节用于以后做新快照。先在麒麟里正常关机，等 QEMU 窗口退出。示例针对本机原虚拟机；如果用的是第 9 节新机，把 `$VM` 改为 `C:\ruanjian\Kylin-ARM64-02`。

复制整段到 Windows PowerShell。把 `$Name` 改成这次的新名字。新快照建议用英文、数字和短横线，避免本机 Windows 版 `qemu-img` 直接传中文标签时出现乱码。每次换一个名字，已有目录不会被覆盖。

```powershell
$Q = 'C:\ruanjian\qemu'
$VM = 'C:\ruanjian\Kylin-ARM64'
$Name = 'before-update-01'
$Dest = "$VM\snapshots\$Name"

if (Test-Path -LiteralPath $Dest) {
    throw "快照目录已存在，请换个名字：$Dest"
} elseif (Get-CimInstance Win32_Process -Filter "Name LIKE 'qemu-system-aarch64%.exe'" -ErrorAction Stop | Where-Object { $_.CommandLine -like "*$VM\kylin.qcow2*" }) {
    throw '这台虚拟机仍在运行，请先在麒麟中正常关机'
} else {
    Get-Item -LiteralPath "$VM\kylin.qcow2","$VM\vars.fd","$Q\qemu-img.exe" -ErrorAction Stop | Out-Null
    New-Item -ItemType Directory -Path $Dest -ErrorAction Stop | Out-Null
    & "$Q\qemu-img.exe" convert -f qcow2 -O qcow2 "$VM\kylin.qcow2" "$Dest\kylin.qcow2"
    if ($LASTEXITCODE -ne 0) { throw '复制系统盘失败，不能使用此备份' }
    Copy-Item -LiteralPath "$VM\vars.fd" -Destination "$Dest\vars.fd" -ErrorAction Stop
    & "$Q\qemu-img.exe" snapshot -c $Name "$Dest\kylin.qcow2"
    if ($LASTEXITCODE -ne 0) { throw '创建快照失败' }
    & "$Q\qemu-img.exe" check "$Dest\kylin.qcow2"
    if ($LASTEXITCODE -ne 0) { throw '快照盘检查未通过' }
    & "$Q\qemu-img.exe" snapshot -l "$Dest\kylin.qcow2"
    $Dest
}
```

看到 `No errors were found on the image`，并在列表的 `TAG` 列看到 `before-update-01`，才算创建成功。备份期间不要启动原机。

- `convert` 把当前系统盘导出为独立的 QCOW2 文件，`snapshot -c` 在**副本**中创建命名快照，`snapshot -l` 列出快照。`vars.fd` 单独保存同一时点的 UEFI 启动变量。每份备份都需要额外磁盘空间。
- 这是关机后的磁盘快照，`VM_SIZE` 为 `0 B` 表示没有保存运行内存。恢复后要重新开机登录。此配置的可写 UEFI 文件是 raw 格式，不使用 `savevm` 或在线迁移。

## 12. 恢复“原始机器”快照并开机

**把快照恢复到新目录，保留现在的系统。** 建议先关闭原虚拟机，避免两台相同的麒麟同时运行。无需安装 ISO，也不用执行第 9、11 节。

| 用途 | 本机路径 |
|---|---|
| 现有虚拟机，保持不动 | `C:\ruanjian\Kylin-ARM64` |
| “原始机器”快照和配套 UEFI 文件 | `C:\ruanjian\Kylin-ARM64\snapshots\原始机器` |
| 恢复出来的可用虚拟机 | `C:\ruanjian\Kylin-ARM64-Restored` |

### 12.1 提取指定快照

在 Windows PowerShell 里整段执行。恢复现有的“原始机器”时无需改参数。以后恢复第 11 节的示例，只要把 `$Name` 改为 `'before-update-01'`。如果恢复目录已经存在，把 `$Restore` 换成另一个未使用的目录，第 12.2 节也要同步修改。

```powershell
$Q = 'C:\ruanjian\qemu'
$VM = 'C:\ruanjian\Kylin-ARM64'
$Name = '原始机器'
$Src = "$VM\snapshots\$Name"
$Restore = 'C:\ruanjian\Kylin-ARM64-Restored'

if (Test-Path -LiteralPath $Restore) {
    throw "恢复目录已存在，请换一个新目录：$Restore"
} else {
    Get-Item -LiteralPath "$Src\kylin.qcow2","$Src\vars.fd","$Q\qemu-img.exe" -ErrorAction Stop | Out-Null
    $info = & "$Q\qemu-img.exe" info --output=json "$Src\kylin.qcow2" | ConvertFrom-Json -ErrorAction Stop
    if ($LASTEXITCODE -ne 0) { throw '读取快照列表失败' }
    $match = @($info.snapshots | Where-Object { $_.name -ceq $Name })
    if ($match.Count -ne 1) { throw '找不到唯一同名快照，已停止' }
    $id = $match[0].id
    "选中快照 $Name，编号 $id"
    New-Item -ItemType Directory -Path $Restore -ErrorAction Stop | Out-Null
    & "$Q\qemu-img.exe" convert -f qcow2 -l "snapshot.id=$id" -O qcow2 "$Src\kylin.qcow2" "$Restore\kylin.qcow2"
    if ($LASTEXITCODE -ne 0) { throw '提取快照失败，请勿启动恢复盘' }
    & "$Q\qemu-img.exe" check "$Restore\kylin.qcow2"
    if ($LASTEXITCODE -ne 0) { throw '恢复盘检查未通过，请勿启动' }
    Copy-Item -LiteralPath "$Src\vars.fd" -Destination "$Restore\vars.fd" -ErrorAction Stop
    Get-ChildItem -LiteralPath $Restore | Format-Table Name,Length
}
```

本机应显示 **选中快照 原始机器，编号 2**。编号 1 是早期乱码标签。`info --output=json` 读取快照列表，`-ceq` 按名称精确匹配，`convert -l` 提取该编号对应的磁盘内容。不同备份的编号可能不同。

确认检查无错误，且恢复目录里有 `kylin.qcow2` 和 `vars.fd` 后再开机。原备份里的 `state.bin` 是未完成的内存导出文件，恢复时不要使用。不要对原盘执行 `snapshot -a`，该命名快照在备份盘里。

### 12.2 从恢复盘开机

下面这段以后可以单独运行。**桌面原有的“银河麒麟 ARM64 开机”快捷方式仍然指向原系统。** 要进入恢复版，请用下面的命令，确认窗口标题包含 `Kylin-ARM64-Restored`。

```powershell
$Q = 'C:\ruanjian\qemu'
$VM = 'C:\ruanjian\Kylin-ARM64-Restored'

if ((Test-Path -LiteralPath "$VM\kylin.qcow2" -PathType Leaf) -and (Test-Path -LiteralPath "$VM\vars.fd" -PathType Leaf)) {
    Start-Process -FilePath "$Q\qemu-system-aarch64.exe" -ArgumentList @(
        '-machine virt,gic-version=3 -cpu cortex-a72 -smp 4 -m 8192'
        "-drive if=pflash,format=raw,readonly=on,file=`"$Q\share\edk2-aarch64-code.fd`""
        "-drive if=pflash,format=raw,file=`"$VM\vars.fd`""
        "-drive if=none,id=hd,format=qcow2,file=`"$VM\kylin.qcow2`""
        '-device virtio-blk-pci,drive=hd -device virtio-gpu-pci'
        '-device qemu-xhci -device usb-kbd -device usb-tablet'
        '-boot menu=on'
        '-netdev user,id=net0 -device virtio-net-pci,netdev=net0'
        "-name $(Split-Path -Leaf $VM)"
    )
} else {
    throw "恢复文件不全，请检查 $VM"
}
```

**验证方法**　用快照创建时的账号和密码登录，检查当时的文件和应用，再正常关机并执行第 12.2 节重启。此前已将编号 2 提取到独立测试盘，在不挂 ISO、断网的情况下启动到麒麟图形登录页，未验证登录后的业务数据。
