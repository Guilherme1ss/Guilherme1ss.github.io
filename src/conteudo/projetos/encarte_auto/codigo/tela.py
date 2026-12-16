import ctypes
import pyautogui
from screeninfo import get_monitors

LARGURA, ALTURA, DPI = 1920, 1080, 120


def dpi_do_monitor(monitor):
    try:
        h = ctypes.windll.user32.MonitorFromPoint((monitor.x, monitor.y), 2)
        x, y = ctypes.c_uint(), ctypes.c_uint()
        ctypes.windll.shcore.GetDpiForMonitor(h, 0, ctypes.byref(x), ctypes.byref(y))
        return x.value, y.value
    except OSError:
        return 96, 96


def escalar(x, y):
    mx, my = pyautogui.position()
    monitor = next((m for m in get_monitors()
                    if m.x <= mx < m.x + m.width and m.y <= my < m.y + m.height),
                   get_monitors()[0])
    dx, dy = dpi_do_monitor(monitor)
    return (int(x * monitor.width / LARGURA * dx / DPI),
            int(y * monitor.height / ALTURA * dy / DPI))
