"""Read Windows DXGI adapter names and boot-specific LUIDs via IDXGIFactory."""
import ctypes as c
import json
import uuid


class Description(c.Structure):
    _fields_ = [("name", c.c_wchar * 128), ("vendor", c.c_uint32),
                ("device", c.c_uint32), ("subsystem", c.c_uint32), ("revision", c.c_uint32),
                ("dedicated", c.c_size_t), ("system", c.c_size_t), ("shared", c.c_size_t),
                ("low", c.c_uint32), ("high", c.c_int32)]


def call(obj, slot, *args):
    table = c.cast(obj, c.POINTER(c.POINTER(c.c_void_p))).contents
    fn = c.WINFUNCTYPE(c.c_int32, c.c_void_p, *(type(arg) for arg in args))(table[slot])
    return fn(obj, *args)


def adapters():
    iid = uuid.UUID("7b7166ec-21c7-44ae-b21a-c9ae321ae369").bytes_le
    factory = c.c_void_p()
    result = c.windll.dxgi.CreateDXGIFactory(iid, c.byref(factory))
    if result:
        raise OSError(hex(result & 0xffffffff))
    try:
        index = 0
        while True:
            adapter = c.c_void_p()
            result = call(factory, 7, c.c_uint(index), c.pointer(adapter))
            if result & 0xffffffff == 0x887a0002:
                return
            if result:
                raise OSError(hex(result & 0xffffffff))
            try:
                info = Description()
                if call(adapter, 8, c.pointer(info)):
                    raise OSError("IDXGIAdapter::GetDesc failed")
                yield dict(name=info.name, vendor=hex(info.vendor), device=hex(info.device),
                           luid=f"{info.high},{info.low}", counter=f"0x{info.high:08X}_0x{info.low:08X}",
                           dedicated_mib=info.dedicated//1048576)
            finally:
                call(adapter, 2)
            index += 1
    finally:
        call(factory, 2)


if __name__ == "__main__":
    print(json.dumps(list(adapters())))
