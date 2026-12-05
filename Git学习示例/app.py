"""一个便于学习调试和 Git 的简单计算器。"""

def main():
    print('简单计算器 v2：加法和减法')
    operation = input('请选择 + 或 -：').strip()
    if operation not in ('+', '-'):
        print('不支持这个运算。')
        return
    try:
        first = float(input('请输入第一个数字：'))
        second = float(input('请输入第二个数字：'))
    except ValueError:
        print('请输入有效数字。')
        return
    result = first + second if operation == '+' else first - second
    print(f'结果：{result}')


if __name__ == '__main__':
    main()
