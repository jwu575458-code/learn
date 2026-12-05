import sqlite3
import tkinter as tk
from tkinter import ttk, messagebox
from datetime import date
from decimal import Decimal, InvalidOperation
from pathlib import Path

BASE = Path(__file__).resolve().parent
db = sqlite3.connect(BASE / '账本数据.db')
db.execute('CREATE TABLE IF NOT EXISTS records (id INTEGER PRIMARY KEY, day TEXT NOT NULL, kind TEXT NOT NULL, category TEXT NOT NULL, cents INTEGER NOT NULL, note TEXT NOT NULL)')
db.commit()

root = tk.Tk()
root.title('我的记账本')
root.geometry('880x600')
root.minsize(720, 500)
style = ttk.Style(root)
style.theme_use('clam')
style.configure('TFrame', background='#f3f6fa')
style.configure('TLabel', background='#f3f6fa', font=('Microsoft YaHei', 10))
style.configure('Title.TLabel', font=('Microsoft YaHei', 20, 'bold'), foreground='#183452')
style.configure('Summary.TLabel', font=('Microsoft YaHei', 12, 'bold'), foreground='#174d77')
style.configure('TButton', font=('Microsoft YaHei', 10), padding=6)
style.configure('Treeview', rowheight=29, font=('Microsoft YaHei', 10))
style.configure('Treeview.Heading', font=('Microsoft YaHei', 10, 'bold'))
root.configure(bg='#f3f6fa')

categories = {'支出': ['餐饮', '购物', '交通', '住房', '生活缴费', '医疗', '娱乐', '其他'],
              '收入': ['工资', '奖金', '兼职', '理财', '其他']}
day = tk.StringVar(value=date.today().isoformat())
kind = tk.StringVar(value='支出')
category = tk.StringVar(value='餐饮')
amount = tk.StringVar()
note = tk.StringVar()
month = tk.StringVar(value=date.today().strftime('%Y-%m'))
summary = tk.StringVar()

outer = ttk.Frame(root, padding=20)
outer.pack(fill='both', expand=True)
ttk.Label(outer, text='我的记账本', style='Title.TLabel').pack(anchor='w')
ttk.Label(outer, text='记录每一笔收支，了解每月收支情况').pack(anchor='w', pady=(3, 14))
form = ttk.LabelFrame(outer, text='新增记录', padding=12)
form.pack(fill='x')
for i, (label, variable, width) in enumerate([('日期', day, 12), ('类型', kind, 8), ('分类', category, 12), ('金额（元）', amount, 12), ('备注', note, 18)]):
    ttk.Label(form, text=label).grid(row=0, column=i, padx=4, sticky='w')
    if label == '类型':
        widget = ttk.Combobox(form, textvariable=variable, values=list(categories), state='readonly', width=width)
        widget.bind('<<ComboboxSelected>>', lambda e: change_kind())
    elif label == '分类':
        category_box = ttk.Combobox(form, textvariable=variable, values=categories[kind.get()], state='readonly', width=width)
        widget = category_box
    else:
        widget = ttk.Entry(form, textvariable=variable, width=width)
    widget.grid(row=1, column=i, padx=4, pady=5, sticky='ew')

def change_kind():
    category_box['values'] = categories[kind.get()]
    category.set(categories[kind.get()][0])

def refresh():
    try:
        selected = date.fromisoformat(month.get() + '-01').strftime('%Y-%m')
    except ValueError:
        messagebox.showerror('月份格式错误', '请输入有效月份，例如 2026-12。')
        return
    for row in tree.get_children():
        tree.delete(row)
    rows = db.execute('SELECT id, day, kind, category, cents, note FROM records WHERE substr(day,1,7)=? ORDER BY day DESC, id DESC', (selected,)).fetchall()
    income = expense = 0
    for ident, d, k, cat, cents, n in rows:
        if k == '收入': income += cents
        else: expense += cents
        tree.insert('', 'end', iid=str(ident), values=(d, k, cat, f'{cents / 100:.2f}', n))
    summary.set(f'收入  ¥{income / 100:.2f}     支出  ¥{expense / 100:.2f}     结余  ¥{(income-expense) / 100:.2f}')

def add():
    try:
        d = date.fromisoformat(day.get()).isoformat()
        value = Decimal(amount.get().strip())
        if not value.is_finite() or value <= 0 or value != value.quantize(Decimal('0.01')) or value > Decimal('9999999999'):
            raise ValueError
    except (ValueError, InvalidOperation):
        messagebox.showerror('输入有误', '请填写有效日期（如 2026-12-05）和大于 0、最多两位小数的金额。')
        return
    db.execute('INSERT INTO records(day,kind,category,cents,note) VALUES(?,?,?,?,?)', (d, kind.get(), category.get(), int(value * 100), note.get().strip()))
    db.commit()
    month.set(d[:7])
    amount.set('')
    note.set('')
    refresh()

ttk.Button(form, text='保存记录', command=add).grid(row=1, column=5, padx=8)
bar = ttk.Frame(outer)
bar.pack(fill='x', pady=(18, 8))
ttk.Label(bar, text='查看月份').pack(side='left')
ttk.Entry(bar, textvariable=month, width=10).pack(side='left', padx=8)
ttk.Button(bar, text='查询', command=refresh).pack(side='left')
ttk.Label(bar, textvariable=summary, style='Summary.TLabel').pack(side='right')

table = ttk.Frame(outer)
table.pack(fill='both', expand=True)
tree = ttk.Treeview(table, columns=('day', 'kind', 'category', 'amount', 'note'), show='headings', selectmode='browse')
for col, label, width in [('day', '日期', 105), ('kind', '类型', 65), ('category', '分类', 100), ('amount', '金额（元）', 110), ('note', '备注', 300)]:
    tree.heading(col, text=label)
    tree.column(col, width=width, anchor='w')
scroll = ttk.Scrollbar(table, orient='vertical', command=tree.yview)
tree.configure(yscrollcommand=scroll.set)
tree.pack(side='left', fill='both', expand=True)
scroll.pack(side='right', fill='y')

def delete():
    selected = tree.selection()
    if not selected:
        messagebox.showinfo('提示', '请先选择一条记录。')
        return
    if messagebox.askyesno('删除记录', '确定删除选中的这条记录吗？'):
        db.execute('DELETE FROM records WHERE id=?', (int(selected[0]),))
        db.commit()
        refresh()

ttk.Button(outer, text='删除选中记录', command=delete).pack(anchor='e', pady=(10, 0))
def close():
    db.close()
    root.destroy()
root.protocol('WM_DELETE_WINDOW', close)
refresh()
root.mainloop()
